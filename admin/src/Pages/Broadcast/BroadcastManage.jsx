import React, { useState, useEffect, useContext, useCallback, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Context } from '../../context/AuthContext';
import { 
  getAllUsers, 
  getAllInterviews, 
  broadcastEmailApi, 
  getBroadcastPreviewApi 
} from '../../api/admin.api';
import { toast } from 'react-toastify';
import './Broadcast.css';
import '../Manage.css';

export default function BroadcastManage() {
  const { url, token } = useContext(Context);
  const location = useLocation();

  // Template Type: 'interview' | 'profile_synced'
  const [templateType, setTemplateType] = useState('interview');

  // Target: 'all' | 'selected' | 'test'
  const [target, setTarget] = useState(() => {
    if (location.state?.selectedEmails && location.state.selectedEmails.length > 0) {
      return 'selected';
    }
    return 'all';
  });

  const [users, setUsers] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Selected emails array
  const [selectedEmails, setSelectedEmails] = useState(() => {
    return location.state?.selectedEmails || [];
  });

  // Direct test email address
  const [testEmail, setTestEmail] = useState('12mudassarkhan@gmail.com');

  // Common subject & note
  const [customSubject, setCustomSubject] = useState('');
  const [customMessage, setCustomMessage] = useState('');

  // Template 1: Interview Experience State
  const [interviewData, setInterviewData] = useState({
    companyName: 'Google',
    role: 'Software Development Engineer',
    authorName: 'Mudassar Khan',
    experienceLevel: 'Fresher / Student',
    roundsCount: '3 Rounds',
    difficulty: 'Medium',
    outcome: 'cleared',
    prepTips: 'Focus on core Data Structures, Binary Search, Graph algorithms, and clean communication.',
    interviewUrl: 'https://codedev-network-jmi.onrender.com/interviews',
    selectedInterviewId: '',
  });

  // Template 2: Profile Synced State
  const [profileData, setProfileData] = useState({
    platforms: ['LeetCode', 'Codeforces', 'CodeChef', 'GeeksforGeeks'],
    profileUrl: 'https://codedev-network-jmi.onrender.com/profile',
  });

  // Preview Modal State
  const [showPreview, setShowPreview] = useState(false);
  const [previewContent, setPreviewContent] = useState({ subject: '', html: '' });
  const [previewLoading, setPreviewLoading] = useState(false);

  // Sending State
  const [sending, setSending] = useState(false);
  const [broadcastResult, setBroadcastResult] = useState(null);

  // Fetch users & interviews for selection
  const fetchData = useCallback(async () => {
    try {
      setLoadingUsers(true);
      const [usersRes, interviewsRes] = await Promise.allSettled([
        getAllUsers(url, token),
        getAllInterviews(url, token),
      ]);

      if (usersRes.status === 'fulfilled' && usersRes.value.data?.success) {
        setUsers(usersRes.value.data.data || []);
      }
      if (interviewsRes.status === 'fulfilled' && interviewsRes.value.data?.success) {
        setInterviews(interviewsRes.value.data.data || []);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load initial data');
    } finally {
      setLoadingUsers(false);
    }
  }, [url, token]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle selecting an existing interview from dropdown to auto-fill
  const handleSelectInterview = (e) => {
    const id = e.target.value;
    if (!id) {
      setInterviewData((prev) => ({ ...prev, selectedInterviewId: '' }));
      return;
    }
    const found = interviews.find((item) => item._id === id);
    if (found) {
      const roundsCount = found.rounds?.length
        ? `${found.rounds.length} Round${found.rounds.length > 1 ? 's' : ''}`
        : 'Multiple Rounds';
      const difficulty = found.rounds?.[0]?.difficulty || 'Medium';

      setInterviewData({
        selectedInterviewId: id,
        companyName: found.companyDetails?.companyName || 'Company',
        role: found.companyDetails?.role || 'Software Engineer',
        authorName: found.personalInfo?.name || found.user?.username || 'Community Member',
        experienceLevel: found.companyDetails?.experienceLevel || 'Fresher / Student',
        roundsCount,
        difficulty,
        outcome: found.feedback?.outcome || 'cleared',
        prepTips: found.feedback?.prepTips || '',
        interviewUrl: `https://codedev-network-jmi.onrender.com/interviews/${id}`,
      });
      toast.info(`Loaded details for ${found.companyDetails?.companyName}`);
    }
  };

  // Filter users by search term
  const filteredUsers = useMemo(() => {
    if (!searchTerm.trim()) return users;
    const term = searchTerm.toLowerCase();
    return users.filter(
      (u) =>
        u.username?.toLowerCase().includes(term) ||
        u.email?.toLowerCase().includes(term) ||
        u.branch?.toLowerCase().includes(term)
    );
  }, [users, searchTerm]);

  // Toggle user checkbox
  const handleToggleUser = (email) => {
    if (!email) return;
    setSelectedEmails((prev) => {
      if (prev.includes(email)) {
        return prev.filter((e) => e !== email);
      } else {
        return [...prev, email];
      }
    });
  };

  // Select All / Deselect All
  const handleSelectAllUsers = () => {
    const validEmails = filteredUsers.map((u) => u.email).filter(Boolean);
    const combined = Array.from(new Set([...selectedEmails, ...validEmails]));
    setSelectedEmails(combined);
  };

  const handleClearSelectedUsers = () => {
    setSelectedEmails([]);
  };

  // Toggle platform for Profile Synced template
  const handleTogglePlatform = (platform) => {
    setProfileData((prev) => {
      const exists = prev.platforms.includes(platform);
      return {
        ...prev,
        platforms: exists
          ? prev.platforms.filter((p) => p !== platform)
          : [...prev.platforms, platform],
      };
    });
  };

  // Build active template payload for API
  const getActivePayload = useCallback(() => {
    const templateData =
      templateType === 'interview'
        ? {
            companyName: interviewData.companyName,
            role: interviewData.role,
            authorName: interviewData.authorName,
            experienceLevel: interviewData.experienceLevel,
            roundsCount: interviewData.roundsCount,
            difficulty: interviewData.difficulty,
            outcome: interviewData.outcome,
            prepTips: interviewData.prepTips,
            interviewUrl: interviewData.interviewUrl,
          }
        : {
            platforms: profileData.platforms,
            profileUrl: profileData.profileUrl,
          };

    let targetPayload = target;
    let recipientEmails = [];

    if (target === 'test') {
      targetPayload = 'selected';
      recipientEmails = [testEmail.trim()];
    } else if (target === 'selected') {
      recipientEmails = selectedEmails;
    }

    return {
      type: templateType,
      target: targetPayload,
      recipientEmails,
      customSubject: customSubject.trim() || undefined,
      customMessage: customMessage.trim() || undefined,
      templateData,
    };
  }, [
    templateType,
    target,
    testEmail,
    selectedEmails,
    customSubject,
    customMessage,
    interviewData,
    profileData,
  ]);

  // Fetch preview
  const handleOpenPreview = async () => {
    try {
      setPreviewLoading(true);
      setShowPreview(true);
      const payload = getActivePayload();
      const res = await getBroadcastPreviewApi(url, token, payload);
      if (res.data?.success) {
        setPreviewContent(res.data.data);
      } else {
        toast.error('Failed to generate preview');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error fetching preview');
    } finally {
      setPreviewLoading(false);
    }
  };

  // Trigger broadcast
  const handleSendBroadcast = async () => {
    const payload = getActivePayload();

    if (payload.target === 'selected' && (!payload.recipientEmails || payload.recipientEmails.length === 0)) {
      toast.warning('Please select at least one recipient user or enter a test email.');
      return;
    }

    // Confirmation message based on target
    let confirmMsg = '';
    if (target === 'all') {
      confirmMsg = `Are you sure you want to broadcast this email to all ${users.length} registered users on the platform?`;
    } else if (target === 'selected') {
      confirmMsg = `Are you sure you want to send this email to ${payload.recipientEmails.length} selected users?`;
    } else {
      confirmMsg = `Send test email to ${testEmail}?`;
    }

    if (!window.confirm(confirmMsg)) {
      return;
    }

    try {
      setSending(true);
      setBroadcastResult(null);
      const res = await broadcastEmailApi(url, token, payload);

      if (res.data?.success) {
        setBroadcastResult(res.data.data);
        toast.success(res.data.message || 'Broadcast completed successfully.');
      } else {
        toast.error(res.data?.message || 'Broadcast failed.');
      }
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || 'Failed to send broadcast.');
    } finally {
      setSending(false);
    }
  };

  // Determine recipient count description
  const recipientSummary = useMemo(() => {
    if (target === 'all') {
      return `All Platform Users (${users.length} total)`;
    } else if (target === 'selected') {
      return `${selectedEmails.length} Selected Users`;
    } else {
      return `Test Recipient: ${testEmail || 'None'}`;
    }
  }, [target, users.length, selectedEmails.length, testEmail]);

  return (
    <div className="broadcast-container">
      {/* Page Header */}
      <div className="broadcast-header">
        <div>
          <h2>Broadcast Emails</h2>
          <p>Compose and dispatch announcement emails to platform users</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            type="button"
            className="secondary-btn"
            onClick={handleOpenPreview}
          >
            Preview Email
          </button>
        </div>
      </div>

      {/* Broadcast Result Banner if sent */}
      {broadcastResult && (
        <div className={`broadcast-alert ${broadcastResult.failedCount === 0 ? 'alert-success' : 'alert-warning'}`}>
          <div>
            <strong>Broadcast Summary:</strong> {broadcastResult.sentCount} of {broadcastResult.total} emails delivered successfully.
            {broadcastResult.failedCount > 0 && (
              <span style={{ display: 'block', marginTop: '4px' }}>
                Failed recipients ({broadcastResult.failedCount}): {broadcastResult.failedEmails?.join(', ')}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Main Form Grid */}
      <div className="broadcast-grid">
        {/* Left Column: Template Selection & Fields */}
        <div className="broadcast-card">
          <h3 className="card-title">1. Select Email Format</h3>

          <div className="template-selector">
            {/* Template 1: New Interview Experience */}
            <div
              className={`template-card ${templateType === 'interview' ? 'active' : ''}`}
              onClick={() => setTemplateType('interview')}
            >
              <span className="template-badge">Format 1</span>
              <p className="template-title">Interview Experience</p>
              <p className="template-desc">
                Notify users regarding a new interview experience submission with company, role, rounds, and advice.
              </p>
            </div>

            {/* Template 2: Profile Synced Notification */}
            <div
              className={`template-card ${templateType === 'profile_synced' ? 'active' : ''}`}
              onClick={() => setTemplateType('profile_synced')}
            >
              <span className="template-badge">Format 2</span>
              <p className="template-title">Profile Synced</p>
              <p className="template-desc">
                Notify users that their competitive coding stats across platforms are synchronized.
              </p>
            </div>
          </div>

          <h3 className="card-title" style={{ marginTop: '8px' }}>
            2. Email Details & Content
          </h3>

          {/* Template 1 Specific Fields */}
          {templateType === 'interview' && (
            <div className="modal-form">
              {/* Quick load from existing interview experiences */}
              {interviews.length > 0 && (
                <div className="form-group">
                  <label>Auto-fill From Recent Interview Experience (Optional)</label>
                  <select
                    value={interviewData.selectedInterviewId}
                    onChange={handleSelectInterview}
                  >
                    <option value="">-- Select an existing interview experience --</option>
                    {interviews.slice(0, 20).map((exp) => (
                      <option key={exp._id} value={exp._id}>
                        {exp.companyDetails?.companyName} - {exp.companyDetails?.role} (by {exp.personalInfo?.name || exp.user?.username})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Company Name *</label>
                  <input
                    type="text"
                    value={interviewData.companyName}
                    onChange={(e) => setInterviewData({ ...interviewData, companyName: e.target.value })}
                    placeholder="e.g. Google, Amazon"
                  />
                </div>
                <div className="form-group">
                  <label>Role / Position *</label>
                  <input
                    type="text"
                    value={interviewData.role}
                    onChange={(e) => setInterviewData({ ...interviewData, role: e.target.value })}
                    placeholder="e.g. Software Engineer"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Shared By (Candidate Name)</label>
                  <input
                    type="text"
                    value={interviewData.authorName}
                    onChange={(e) => setInterviewData({ ...interviewData, authorName: e.target.value })}
                    placeholder="Candidate name"
                  />
                </div>
                <div className="form-group">
                  <label>Result / Outcome</label>
                  <select
                    value={interviewData.outcome}
                    onChange={(e) => setInterviewData({ ...interviewData, outcome: e.target.value })}
                  >
                    <option value="cleared">Cleared</option>
                    <option value="waiting">Awaiting Results</option>
                    <option value="rejected">Completed</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Rounds Count</label>
                  <input
                    type="text"
                    value={interviewData.roundsCount}
                    onChange={(e) => setInterviewData({ ...interviewData, roundsCount: e.target.value })}
                    placeholder="e.g. 3 Rounds"
                  />
                </div>
                <div className="form-group">
                  <label>Difficulty</label>
                  <select
                    value={interviewData.difficulty}
                    onChange={(e) => setInterviewData({ ...interviewData, difficulty: e.target.value })}
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Preparation Advice</label>
                <textarea
                  rows="2"
                  value={interviewData.prepTips}
                  onChange={(e) => setInterviewData({ ...interviewData, prepTips: e.target.value })}
                  placeholder="Key advice or topic highlights..."
                />
              </div>

              <div className="form-group">
                <label>Interview Link (URL)</label>
                <input
                  type="text"
                  value={interviewData.interviewUrl}
                  onChange={(e) => setInterviewData({ ...interviewData, interviewUrl: e.target.value })}
                  placeholder="https://..."
                />
              </div>
            </div>
          )}

          {/* Template 2 Specific Fields */}
          {templateType === 'profile_synced' && (
            <div className="modal-form">
              <div className="form-group">
                <label>Platforms Synchronized</label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {['LeetCode', 'Codeforces', 'CodeChef', 'GeeksforGeeks'].map((plat) => {
                    const active = profileData.platforms.includes(plat);
                    return (
                      <button
                        key={plat}
                        type="button"
                        onClick={() => handleTogglePlatform(plat)}
                        style={{
                          padding: '6px 14px',
                          borderRadius: '4px',
                          border: active ? '1px solid #ffa116' : '1px solid #cbd5e1',
                          background: active ? '#fffbeb' : '#ffffff',
                          color: active ? '#111827' : '#64748b',
                          fontWeight: active ? '600' : '500',
                          fontSize: '13px',
                          cursor: 'pointer',
                        }}
                      >
                        {plat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="form-group">
                <label>Profile Destination Link</label>
                <input
                  type="text"
                  value={profileData.profileUrl}
                  onChange={(e) => setProfileData({ ...profileData, profileUrl: e.target.value })}
                  placeholder="https://codedev-network-jmi.onrender.com/profile"
                />
              </div>
            </div>
          )}

          {/* Common Subject & Admin Note fields */}
          <div className="modal-form" style={{ marginTop: '8px' }}>
            <div className="form-group">
              <label>Custom Subject (Leave empty for standard subject)</label>
              <input
                type="text"
                placeholder={
                  templateType === 'interview'
                    ? `Default: New Interview Experience: ${interviewData.companyName} (${interviewData.role}) - CodeDev Network`
                    : `Default: Your Profile Has Been Synced - CodeDev Network`
                }
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Optional Note from Admin</label>
              <textarea
                rows="2"
                placeholder="Add an optional message or note included in the email..."
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Right Column: Recipient Targeting */}
        <div className="broadcast-card">
          <h3 className="card-title">3. Choose Recipients</h3>

          {/* Target Tabs */}
          <div className="target-tabs">
            <button
              type="button"
              className={`target-tab ${target === 'all' ? 'active' : ''}`}
              onClick={() => setTarget('all')}
            >
              All Users ({users.length})
            </button>
            <button
              type="button"
              className={`target-tab ${target === 'selected' ? 'active' : ''}`}
              onClick={() => setTarget('selected')}
            >
              Select Users ({selectedEmails.length})
            </button>
            <button
              type="button"
              className={`target-tab ${target === 'test' ? 'active' : ''}`}
              onClick={() => setTarget('test')}
            >
              Single Test Email
            </button>
          </div>

          {/* Target All Notice */}
          {target === 'all' && (
            <div className="broadcast-alert alert-warning">
              <div>
                <strong>Global Broadcast Mode:</strong>
                <p style={{ margin: '4px 0 0 0' }}>
                  This will dispatch the email to all <strong>{users.length}</strong> registered users on CodeDev Network.
                  To verify delivery safely, switch to the <em>"Single Test Email"</em> tab.
                </p>
              </div>
            </div>
          )}

          {/* Target Test Box */}
          {target === 'test' && (
            <div className="modal-form">
              <div className="broadcast-alert alert-info">
                <div>
                  <strong>Safe Test Mode:</strong> The email will only be delivered to the specified address below.
                </div>
              </div>
              <div className="form-group">
                <label>Test Recipient Email Address</label>
                <input
                  type="email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="12mudassarkhan@gmail.com"
                />
              </div>
            </div>
          )}

          {/* Target Selected Users Picker */}
          {target === 'selected' && (
            <div className="user-picker">
              <div className="user-picker-toolbar">
                <input
                  type="text"
                  className="user-picker-search"
                  placeholder="Search by name, email, or branch..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <div className="user-picker-actions">
                  <button
                    type="button"
                    className="btn-sm"
                    onClick={handleSelectAllUsers}
                  >
                    Select All ({filteredUsers.length})
                  </button>
                  <button
                    type="button"
                    className="btn-sm"
                    onClick={handleClearSelectedUsers}
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="user-picker-list">
                {loadingUsers ? (
                  <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                    Loading users...
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                    No matching users found.
                  </div>
                ) : (
                  filteredUsers.map((u) => {
                    const isSelected = selectedEmails.includes(u.email);
                    return (
                      <div
                        key={u._id}
                        className={`user-picker-item ${isSelected ? 'selected' : ''}`}
                        onClick={() => handleToggleUser(u.email)}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}}
                        />
                        <div className="user-picker-info">
                          <div>
                            <div className="user-picker-name">{u.username}</div>
                            <div className="user-picker-email">{u.email}</div>
                          </div>
                          <div style={{ fontSize: '11.5px', color: '#64748b', textAlign: 'right' }}>
                            {u.branch || 'Student'}
                            {u.role === 'admin' && (
                              <span style={{ marginLeft: '6px', color: '#ffa116', fontWeight: 'bold' }}>
                                (Admin)
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* Quick info about destination */}
          <div style={{ fontSize: '13px', color: '#64748b', marginTop: 'auto' }}>
            Current Destination: <strong>{recipientSummary}</strong>
          </div>
        </div>
      </div>

      {/* Broadcast Action Footer */}
      <div className="broadcast-footer">
        <div className="broadcast-summary">
          Ready to dispatch: <strong>{templateType === 'interview' ? 'Interview Experience' : 'Profile Synced'}</strong> email to <strong>{recipientSummary}</strong>.
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            type="button"
            className="secondary-btn"
            onClick={handleOpenPreview}
          >
            Preview Email
          </button>
          <button
            type="button"
            className="btn-broadcast"
            disabled={sending}
            onClick={handleSendBroadcast}
          >
            {sending ? (
              'Sending Broadcast...'
            ) : target === 'all' ? (
              `Broadcast to All Users (${users.length})`
            ) : target === 'selected' ? (
              `Send to ${selectedEmails.length} Users`
            ) : (
              'Send Test Email'
            )}
          </button>
        </div>
      </div>

      {/* Live Preview Modal */}
      {showPreview && (
        <div className="preview-modal-overlay" onClick={() => setShowPreview(false)}>
          <div className="preview-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="preview-modal-header">
              <h3>Email Live Preview</h3>
              <button
                type="button"
                className="action-btn"
                style={{ color: '#ffffff', fontSize: '16px' }}
                onClick={() => setShowPreview(false)}
              >
                Close
              </button>
            </div>

            <div className="preview-modal-body">
              {previewLoading ? (
                <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                  Generating preview...
                </div>
              ) : (
                <div>
                  <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '12px 16px', marginBottom: '14px', fontSize: '13.5px' }}>
                    <div style={{ marginBottom: '4px' }}>
                      <strong>Subject:</strong> {previewContent.subject}
                    </div>
                    <div>
                      <strong>From:</strong> CodeDev Network &lt;no-reply@codedev-network.com&gt;
                    </div>
                  </div>

                  <div className="preview-frame-container">
                    <div
                      dangerouslySetInnerHTML={{ __html: previewContent.html }}
                      style={{ overflowX: 'auto' }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="preview-modal-footer">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setShowPreview(false)}
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
