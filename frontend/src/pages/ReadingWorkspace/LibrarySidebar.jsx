import React from 'react';

const LibrarySidebar = ({ documents, currentDocument, onDocumentSelect }) => {
  return (
    <div className="glass-box" style={{ width: '250px', display: 'flex', flexDirection: 'column', padding: '15px', overflowY: 'auto' }}>
      <h3 style={{ marginBottom: '10px', fontSize: '1.1rem' }}>Library</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {documents.map(d => (
          <div
            key={d.id}
            onClick={() => onDocumentSelect(d.id)}
            style={{
              padding: '10px',
              backgroundColor: currentDocument?.id === d.id ? 'var(--accent-color)' : 'transparent',
              color: currentDocument?.id === d.id ? '#fff' : 'inherit',
              borderRadius: '8px', cursor: 'pointer',
              border: '1px solid var(--glass-border)',
              transition: 'background 0.15s',
            }}
          >
            {(d.original_preview || 'Untitled').slice(0, 30)}…
          </div>
        ))}
      </div>
    </div>
  );
};

export default LibrarySidebar;
