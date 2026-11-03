import User from "../models/User.js";
import bcrypt from "bcryptjs";
import { syncQueue } from "../workers/sync.queue.js";
import Submission from "../models/Submission.js";
import ContestSubmission from "../models/ContestSubmission.js";
import ExternalStats from "../models/ExternalStats.js";
import Scoreboard from "../models/Scoreboard.js";
import InterviewExperience from "../models/InterviewExperience.js";
import Contest from "../models/Contest.js";
import { clearCacheByPrefix } from "../services/cache.service.js";
import { 
  sendWelcomeEmail,
  broadcastEmailBatch 
} from "../services/mail.service.js";
import {
  getInterviewExperienceEmailTemplate,
  getProfileSyncedEmailTemplate
} from "../templates/emails/index.js";

// Get all users
export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({}).select("-password").sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: users.length, data: users });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Create a user manually
export const createUser = async (req, res) => {
    try {
        const { username, email, password, role, branch, platforms, graduationYear } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ success: false, message: "Username, email, and password required" });
        }

        const exists = await User.findOne({ $or: [{ email }, { username }] });
        if (exists) {
            return res.status(409).json({ success: false, message: "User already exists" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            username,
            email,
            password: hashedPassword,
            role: role || "user",
            branch: branch || "",
            graduationYear: graduationYear || "",
            platforms: platforms || {}
        });

        // Send welcome email in background
        sendWelcomeEmail({
            to: newUser.email,
            username: newUser.username,
        }).catch((err) => {
            console.error("[Admin:CreateUser] Error sending welcome email:", err?.message || err);
        });

        // Don't send back the password
        const userObj = newUser.toObject();
        delete userObj.password;

        res.status(201).json({ success: true, message: "User created", data: userObj });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Update a user
export const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { username, email, role, branch, rating, solvedCount, platforms, password, graduationYear } = req.body;

        const updateData = {};
        if (username) updateData.username = username;
        if (email) updateData.email = email;
        if (role) updateData.role = role;
        if (branch !== undefined) updateData.branch = branch;
        if (graduationYear !== undefined) updateData.graduationYear = graduationYear;
        if (rating !== undefined) updateData.rating = rating;
        if (solvedCount !== undefined) updateData.solvedCount = solvedCount;
        if (platforms) updateData.platforms = platforms;

        if (password) {
            const salt = await bcrypt.genSalt(10);
            updateData.password = await bcrypt.hash(password, salt);
        }

        const updatedUser = await User.findByIdAndUpdate(id, updateData, { returnDocument: 'after', runValidators: true }).select("-password");
        if (!updatedUser) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        res.status(200).json({ success: true, message: "User updated", data: updatedUser });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Delete a user
export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        // Perform cascading deletes of user-related data in parallel
        await Promise.all([
            Submission.deleteMany({ userId: id }),
            ContestSubmission.deleteMany({ userId: id }),
            ExternalStats.deleteMany({ userId: id }),
            Scoreboard.deleteMany({ userId: id }),
            InterviewExperience.deleteMany({ user: id }),
            Contest.updateMany({ participants: id }, { $pull: { participants: id } })
        ]);

        const deletedUser = await User.findByIdAndDelete(id);

        if (!deletedUser) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        // Invalidate associated caches
        await Promise.all([
            clearCacheByPrefix("interviews:"),
            clearCacheByPrefix("leaderboard:")
        ]);

        res.status(200).json({ success: true, message: "User deleted and all associated data cleared" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Sync a specific user
export const syncSpecificUser = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        syncQueue.push(user);
        res.status(200).json({ success: true, message: `User ${user.username} queued for sync.` });
    } catch (err) {
        console.error("Admin user sync error:", err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Sync all users
export const syncAllUsers = async (req, res) => {
    try {
        const users = await User.find({});
        if (users.length === 0) {
            return res.status(404).json({ success: false, message: "No users found" });
        }

        users.forEach(user => syncQueue.push(user));
        res.status(200).json({ success: true, message: `All ${users.length} users have been queued for sync.` });
    } catch (err) {
        console.error("Admin full sync error:", err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Get all interview experiences for admin panel
export const getAllInterviewsAdmin = async (req, res) => {
    try {
        const experiences = await InterviewExperience.find({})
            .populate("user", "username email branch graduationYear")
            .sort({ createdAt: -1 })
            .lean();

        res.status(200).json({ success: true, count: experiences.length, data: experiences });
    } catch (err) {
        console.error("Error fetching admin interview experiences:", err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Delete an interview experience by admin
export const deleteInterviewAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const deletedExperience = await InterviewExperience.findByIdAndDelete(id);

        if (!deletedExperience) {
            return res.status(404).json({ success: false, message: "Interview experience not found" });
        }

        // Invalidate cached interview lists so deleted item disappears immediately
        await clearCacheByPrefix("interviews:");

        res.status(200).json({ success: true, message: "Interview experience deleted successfully" });
    } catch (err) {
        console.error("Error deleting interview experience by admin:", err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Update interview outcome by admin
export const updateInterviewOutcomeAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const { outcome } = req.body;

        if (!outcome || !["cleared", "rejected", "waiting"].includes(outcome)) {
            return res.status(400).json({ success: false, message: "Invalid outcome value. Must be cleared, rejected, or waiting." });
        }

        const updatedExperience = await InterviewExperience.findByIdAndUpdate(
            id,
            { "feedback.outcome": outcome },
            { returnDocument: 'after' }
        ).populate("user", "username email branch graduationYear");

        if (!updatedExperience) {
            return res.status(404).json({ success: false, message: "Interview experience not found" });
        }

        // Invalidate cached interview lists so updated outcome reflects immediately
        await clearCacheByPrefix("interviews:");

        res.status(200).json({ success: true, message: "Interview outcome updated successfully", data: updatedExperience });
    } catch (err) {
        console.error("Error updating interview outcome by admin:", err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Broadcast email to all or selected platform users (Admin only)
export const broadcastEmail = async (req, res) => {
    try {
        const {
            type = "interview", // 'interview' | 'profile_synced' | 'custom'
            target = "all", // 'all' | 'selected'
            recipientEmails = [], // Array of recipient emails when target === 'selected'
            customSubject = "",
            customMessage = "",
            templateData = {}
        } = req.body;

        if (!["interview", "profile_synced", "custom"].includes(type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email type. Must be 'interview', 'profile_synced', or 'custom'."
            });
        }

        let recipients = [];

        if (target === "all") {
            const users = await User.find({ email: { $exists: true, $ne: "" } })
                .select("username email")
                .lean();

            if (!users || users.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "No users found with valid email addresses."
                });
            }

            recipients = users.map(u => ({
                email: u.email,
                username: u.username
            }));
        } else if (target === "selected") {
            if (!Array.isArray(recipientEmails) || recipientEmails.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "At least one recipient email is required when target is 'selected'."
                });
            }

            // Clean emails
            const cleanEmails = recipientEmails
                .map(e => (typeof e === "string" ? e.trim().toLowerCase() : ""))
                .filter(e => e.includes("@"));

            if (cleanEmails.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "No valid recipient email addresses provided."
                });
            }

            // Look up existing users to personalize usernames
            const matchedUsers = await User.find({ email: { $in: cleanEmails } })
                .select("username email")
                .lean();

            const userMap = new Map();
            matchedUsers.forEach(u => {
                if (u.email) userMap.set(u.email.toLowerCase(), u.username);
            });

            recipients = cleanEmails.map(email => ({
                email,
                username: userMap.get(email) || email.split("@")[0] || "Developer"
            }));
        } else {
            return res.status(400).json({
                success: false,
                message: "Invalid target. Must be 'all' or 'selected'."
            });
        }

        console.log(`[Admin:Broadcast] Initiating broadcast: type=${type}, target=${target}, count=${recipients.length}`);

        const results = await broadcastEmailBatch({
            recipients,
            type,
            templateData,
            customSubject,
            customMessage
        });

        res.status(200).json({
            success: true,
            message: `Email broadcast completed: ${results.sentCount} sent, ${results.failedCount} failed out of ${results.total}.`,
            data: results
        });
    } catch (err) {
        console.error("Error in admin broadcastEmail:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Internal server error broadcasting emails"
        });
    }
};

// Generate an email preview for the admin UI
export const getBroadcastPreview = async (req, res) => {
    try {
        const {
            type = "interview",
            customSubject = "",
            customMessage = "",
            templateData = {},
            previewUsername = "Developer"
        } = req.body;

        const clientUrl = (process.env.CLIENT_URL || "https://codedev-network-jmi.onrender.com").replace(/\/$/, "");

        let result;
        if (type === "interview") {
            result = getInterviewExperienceEmailTemplate({
                username: previewUsername,
                clientUrl,
                ...templateData,
                customMessage
            });
        } else if (type === "profile_synced") {
            result = getProfileSyncedEmailTemplate({
                username: previewUsername,
                clientUrl,
                ...templateData,
                customMessage
            });
        } else {
            result = {
                subject: customSubject || "Announcement from CodeDev Network",
                text: customMessage || `Hi ${previewUsername},\n\nAnnouncement from CodeDev Network.`,
                html: templateData.html || `
                    <div style="font-family: sans-serif; max-width: 600px; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
                      <h2 style="color: #ffa116; margin-top: 0;">CodeDev Network</h2>
                      <p>Hi <strong>${previewUsername}</strong>,</p>
                      <div style="margin: 16px 0; line-height: 1.6;">${customMessage || "No message content."}</div>
                    </div>
                `
            };
        }

        if (customSubject) {
            result.subject = customSubject;
        }

        res.status(200).json({
            success: true,
            data: result
        });
    } catch (err) {
        console.error("Error generating broadcast preview:", err);
        res.status(500).json({
            success: false,
            message: err.message || "Failed to generate preview"
        });
    }
};
