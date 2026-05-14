export const Input = ({
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input
    className={`px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-lg focus:border-blue-500 focus:outline-none transition-colors text-white placeholder-zinc-500 ${className}`}
    {...props}
  />
);

export const Textarea = ({
  className = "",
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea
    className={`px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-lg focus:border-blue-500 focus:outline-none transition-colors text-white placeholder-zinc-500 resize-none ${className}`}
    {...props}
  />
);

export const Select = ({
  className = "",
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select
    className={`px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-lg focus:border-blue-500 focus:outline-none transition-colors text-white ${className}`}
    {...props}
  >
    {children}
  </select>
);

interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  children: React.ReactNode;
}

export const Label = ({
  className = "",
  children,
  ...props
}: LabelProps) => (
  <label className={`block text-sm font-medium text-white mb-2 ${className}`} {...props}>
    {children}
  </label>
);
