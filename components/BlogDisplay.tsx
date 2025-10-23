
import React, { useState, useCallback, useRef } from 'react';
import { BlogContent } from '../types';
import { marked } from 'marked';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface BlogDisplayProps {
  content: BlogContent[];
}

const parseMarkdownToHTML = (markdown: string): string => {
    return marked(markdown, { gfm: true, breaks: true });
};

export const BlogDisplay: React.FC<BlogDisplayProps> = ({ content }) => {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle');
  const [downloadStatus, setDownloadStatus] = useState<'idle' | 'downloading'>('idle');
  const blogContentRef = useRef<HTMLDivElement>(null);

  const handleCopy = useCallback(() => {
    if (blogContentRef.current) {
      const htmlContent = blogContentRef.current.innerHTML;
      
      const blob = new Blob([htmlContent], { type: 'text/html' });
      const clipboardItem = new ClipboardItem({ 'text/html': blob });

      navigator.clipboard.write([clipboardItem]).then(() => {
        setCopyStatus('copied');
        setTimeout(() => setCopyStatus('idle'), 2000);
      }).catch(err => {
        console.error('Failed to copy HTML content: ', err);
      });
    }
  }, []);
  
  const handleDownloadPdf = useCallback(() => {
    if (!blogContentRef.current) return;

    setDownloadStatus('downloading');
    const input = blogContentRef.current;

    html2canvas(input, {
      scale: 2, // Higher resolution
      useCORS: true,
      backgroundColor: document.documentElement.classList.contains('dark') ? '#1e293b' : '#ffffff',
    }).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        // Create a PDF with the same dimensions as the captured canvas
        format: [canvas.width, canvas.height] 
      });

      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save('blog-post.pdf');
    }).catch(err => {
      console.error('PDF generation failed:', err);
      alert('Sorry, there was an error creating the PDF.');
    }).finally(() => {
      setDownloadStatus('idle');
    });
  }, []);

  if (content.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 min-h-[400px]">
         <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-slate-400 dark:text-slate-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-300">Your Blog Post Will Appear Here</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-2 text-center">Fill out the form on the left and click "Generate" to create your content.</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 p-4 sm:p-8 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 relative">
      <div className="absolute top-4 right-4 flex items-center space-x-2">
        <button
          onClick={handleCopy}
          className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 font-medium py-2 px-4 rounded-lg text-sm transition-all duration-200 flex items-center"
        >
          {copyStatus === 'idle' ? (
          <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
              Copy HTML
          </>
          ) : (
          <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              Copied!
          </>
          )}
        </button>
        <button
          onClick={handleDownloadPdf}
          disabled={downloadStatus === 'downloading'}
          className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 font-medium py-2 px-4 rounded-lg text-sm transition-all duration-200 flex items-center disabled:opacity-50 disabled:cursor-wait"
        >
          {downloadStatus === 'downloading' ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Saving...
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download PDF
            </>
          )}
        </button>
      </div>

      <div ref={blogContentRef} className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-bold prose-a:text-indigo-600 dark:prose-a:text-indigo-400 prose-img:rounded-lg prose-img:shadow-md">
        {content.map((item, index) => {
          if (item.type === 'text') {
            const html = parseMarkdownToHTML(item.content);
            return <div key={index} dangerouslySetInnerHTML={{ __html: html }} />;
          }
          if (item.type === 'image') {
            return (
              <img
                key={index}
                src={item.src}
                alt={item.alt}
                className="my-6"
              />
            );
          }
          return null;
        })}
      </div>
    </div>
  );
};