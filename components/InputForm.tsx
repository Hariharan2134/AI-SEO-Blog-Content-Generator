import React, { useState } from 'react';

export interface FormState {
  topic: string;
  tone: string;
  primaryKeyword: string;
  secondaryKeywords: string;
  audience: string;
  numSections: string;
  wordCount: string;
  numImages: string;
  contentDepth: string;
  cta: string;
  humanize: boolean;
}

interface InputFormProps {
  onGenerate: (data: FormState) => void;
  isLoading: boolean;
}

export const InputForm: React.FC<InputFormProps> = ({ onGenerate, isLoading }) => {
  const [formState, setFormState] = useState<FormState>({
    topic: '',
    tone: 'Conversational',
    primaryKeyword: '',
    secondaryKeywords: '',
    audience: '',
    numSections: '6',
    wordCount: '1000',
    numImages: '3',
    contentDepth: 'Intermediate',
    cta: 'Share your thoughts in the comments',
    humanize: true,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { id, value, type } = e.target;
    if (type === 'checkbox') {
        const { checked } = e.target as HTMLInputElement;
        setFormState(prevState => ({ ...prevState, [id]: checked }));
    } else {
        setFormState(prevState => ({ ...prevState, [id]: value }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formState.topic.trim()) {
      onGenerate(formState);
    }
  };

  const tones = ["Conversational", "Informative", "Storytelling", "Motivational", "Professional", "Humorous", "Authoritative"];
  const wordCounts = ["700", "1000", "1500"];
  const depths = ["Beginner", "Intermediate", "Expert"];
  const ctas = ["Share your thoughts in the comments", "Subscribe for more updates", "Try our tool now"];

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 sticky top-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="topic" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Blog Topic / Title
          </label>
          <textarea
            id="topic"
            rows={3}
            value={formState.topic}
            onChange={handleChange}
            className="w-full p-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            placeholder="e.g., 'The Future of Renewable Energy'"
            required
          />
        </div>

        <fieldset className="border-t border-slate-200 dark:border-slate-700 pt-4">
          <legend className="text-base font-semibold text-slate-800 dark:text-slate-200 mb-2">Blog Structure</legend>
          <div className="grid grid-cols-2 gap-4">
            <div>
                <label htmlFor="numSections" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Sections</label>
                <input type="number" id="numSections" value={formState.numSections} onChange={handleChange} min="1" max="10" className="w-full p-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg"/>
            </div>
            <div>
                <label htmlFor="numImages" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Images</label>
                <input type="number" id="numImages" value={formState.numImages} onChange={handleChange} min="0" max="5" className="w-full p-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg"/>
            </div>
            <div className="col-span-2">
                <label htmlFor="wordCount" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Word Count</label>
                <select id="wordCount" value={formState.wordCount} onChange={handleChange} className="w-full p-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg">
                    {wordCounts.map(c => <option key={c} value={c}>{`~${c} words`}</option>)}
                </select>
            </div>
             <div className="col-span-2">
                <label htmlFor="contentDepth" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Content Depth</label>
                <select id="contentDepth" value={formState.contentDepth} onChange={handleChange} className="w-full p-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg">
                    {depths.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
            </div>
          </div>
        </fieldset>

        <fieldset className="border-t border-slate-200 dark:border-slate-700 pt-4">
            <legend className="text-base font-semibold text-slate-800 dark:text-slate-200 mb-2">SEO & Style</legend>
            <div className="space-y-4">
                <div>
                    <label htmlFor="primaryKeyword" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Primary Keyword</label>
                    <input type="text" id="primaryKeyword" value={formState.primaryKeyword} onChange={handleChange} className="w-full p-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg" placeholder="e.g., Generative AI"/>
                </div>
                <div>
                    <label htmlFor="secondaryKeywords" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Secondary Keywords</label>
                    <input type="text" id="secondaryKeywords" value={formState.secondaryKeywords} onChange={handleChange} className="w-full p-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg" placeholder="e.g., AI tools, AI use cases"/>
                </div>
                <div>
                    <label htmlFor="audience" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Target Audience</label>
                    <input type="text" id="audience" value={formState.audience} onChange={handleChange} className="w-full p-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg" placeholder="e.g., Tech enthusiasts, Developers"/>
                </div>
                <div>
                    <label htmlFor="tone" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Tone of Voice</label>
                    <select id="tone" value={formState.tone} onChange={handleChange} className="w-full p-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg">
                        {tones.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="flex-grow flex flex-col">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Humanize Content</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">Adds personality & a natural flow.</span>
                  </span>
                  <label htmlFor="humanize" className="inline-flex relative items-center cursor-pointer">
                    <input type="checkbox" id="humanize" className="sr-only peer" checked={formState.humanize} onChange={handleChange} />
                    <div className="w-11 h-6 bg-slate-200 dark:bg-slate-600 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-500 dark:peer-focus:ring-indigo-600 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-500 peer-checked:bg-indigo-600"></div>
                  </label>
                </div>
                 <div>
                    <label htmlFor="cta" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Call-to-Action</label>
                    <select id="cta" value={formState.cta} onChange={handleChange} className="w-full p-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg">
                        {ctas.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
            </div>
        </fieldset>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-900 transition-colors duration-200 disabled:bg-indigo-400 dark:disabled:bg-indigo-800 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Generating...
            </>
          ) : (
            'Generate Blog Post'
          )}
        </button>
      </form>
    </div>
  );
};