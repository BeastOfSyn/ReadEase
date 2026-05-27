import React, { useRef } from 'react';

const WorkspaceToolbar = ({
  inputText,
  setInputText,
  level,
  setLevel,
  handleSimplify,
  loading,
  handlePdfUpload
}) => {
  const fileInputRef = useRef(null);

  return (
    <div className="glass-box workspace-toolbar">
      <textarea
        className="input-field workspace-textarea"
        placeholder="Paste text manually to simplify..."
        value={inputText}
        onChange={e => setInputText(e.target.value)}
      />
      <div className="workspace-toolbar-controls">
        <select className="input-field workspace-select" value={level} onChange={e => setLevel(e.target.value)}>
          <option value="Easy">Easy Level</option>
          <option value="Medium">Medium Level</option>
          <option value="Hard">Hard Level</option>
        </select>
        <button className="btn-primary workspace-btn" onClick={handleSimplify} disabled={!inputText?.trim() || loading}>
          {loading ? 'Processing…' : 'Simplify Text'}
        </button>
        <div className="workspace-divider" />
        <input ref={fileInputRef} type="file" accept=".pdf" style={{ display: 'none' }} onChange={handlePdfUpload} />
        <button className="btn-glass workspace-btn" onClick={() => fileInputRef.current?.click()} disabled={loading}>
          Upload PDF
        </button>
      </div>
    </div>
  );
};

export default WorkspaceToolbar;
