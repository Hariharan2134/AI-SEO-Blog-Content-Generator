import React, { useState, useCallback } from 'react';
import { InputForm, FormState } from './components/InputForm';
import { BlogDisplay } from './components/BlogDisplay';
import { generateBlogPost, generateImage } from './services/geminiService';
import { BlogContent } from './types';
import { Header } from './components/Header';
import { LoadingOverlay } from './components/LoadingOverlay';

const App: React.FC = () => {
  const [generatedContent, setGeneratedContent] = useState<BlogContent[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async (data: FormState) => {
    setIsLoading(true);
    setError(null);
    setGeneratedContent([]);
    setLoadingMessage('Crafting your blog post...');

    try {
      const blogText = await generateBlogPost(data);
      
      const imagePromptRegex = /\[IMAGE:\s*([^\]]+)\]/g;
      const parts = blogText.split(imagePromptRegex);

      const contentPromises: Promise<BlogContent>[] = [];
      const imagePrompts: string[] = [];
      
      parts.forEach((part, index) => {
        if (index % 2 === 1) { // This is an image prompt
          imagePrompts.push(part.trim());
        }
      });
      
      if(imagePrompts.length > 0) {
        setLoadingMessage(`Generating ${imagePrompts.length} custom image(s)... This may take a moment.`);
      }
      
      const imageResults = await Promise.all(
        imagePrompts.map(prompt => generateImage(prompt))
      );

      let imageIndex = 0;
      const finalContent: BlogContent[] = [];

      parts.forEach((part, index) => {
        if (part.trim() === '') return;
        
        if (index % 2 === 0) { // This is text
          finalContent.push({ type: 'text', content: part });
        } else { // This is an image placeholder
           if (imageResults[imageIndex]) {
            finalContent.push({ 
              type: 'image', 
              src: `data:image/jpeg;base64,${imageResults[imageIndex]}`,
              alt: part.trim() 
            });
            imageIndex++;
           }
        }
      });

      setGeneratedContent(finalContent);

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred. Please try again.');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans">
      <Header />
      <main className="container mx-auto p-4 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <InputForm onGenerate={handleGenerate} isLoading={isLoading} />
          </div>
          <div className="lg:col-span-8 relative">
            {isLoading && <LoadingOverlay message={loadingMessage} />}
            {error && (
              <div className="flex items-center justify-center h-full bg-red-100 dark:bg-red-900/20 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg">
                <p><strong>Error:</strong> {error}</p>
              </div>
            )}
            {!isLoading && !error && <BlogDisplay content={generatedContent} />}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;