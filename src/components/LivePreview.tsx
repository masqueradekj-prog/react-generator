import { useState } from 'react';
import { LiveProvider, LivePreview as ReactLivePreview, LiveError } from 'react-live';

type Viewport = 'mobile' | 'tablet' | 'desktop';

const VIEWPORTS: { label: string; key: Viewport; width: string }[] = [
  { label: '모바일', key: 'mobile', width: '375px' },
  { label: '태블릿', key: 'tablet', width: '768px' },
  { label: '데스크탑', key: 'desktop', width: '100%' },
];

interface LivePreviewProps {
  code: string;
}

export function LivePreview({ code }: LivePreviewProps) {
  const [viewport, setViewport] = useState<Viewport>('desktop');
  const currentWidth = VIEWPORTS.find(v => v.key === viewport)!.width;

  return (
    <div className="preview-panel">
      <div className="panel-header">
        <h3>미리보기</h3>
        <div className="viewport-controls">
          {VIEWPORTS.map(({ label, key }) => (
            <button
              key={key}
              className={`viewport-btn${viewport === key ? ' viewport-btn--active' : ''}`}
              onClick={() => setViewport(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="preview-content">
        <LiveProvider code={code} noInline>
          <div className="preview-render" style={{ maxWidth: currentWidth, margin: '0 auto' }}>
            <ReactLivePreview />
          </div>
          <LiveError className="preview-error" />
        </LiveProvider>
      </div>
    </div>
  );
}
