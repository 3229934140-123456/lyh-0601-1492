import { type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

const Textarea = ({ label, className, ...props }: TextareaProps) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          {label}
        </label>
      )}
      <textarea
        className={cn(
          'w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 transition-all duration-200 resize-none',
          'focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600',
          className
        )}
        {...props}
      />
    </div>
  );
};

export default Textarea;
