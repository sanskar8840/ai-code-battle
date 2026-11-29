import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const AIResponse = ({ title, content }) => {
  if (!content) return null;

  return (
    <div className="mt-4 min-w-0 rounded-xl border border-purple-500/20 bg-gray-50 p-5 dark:bg-gray-800">
      <h3 className="mb-4 border-b border-purple-500/20 pb-3 text-lg font-bold text-purple-600 dark:text-purple-400">
        {title}
      </h3>

      <div className="break-words font-body text-sm leading-relaxed
        [&_h1]:mb-3 [&_h1]:mt-4 [&_h1]:text-xl [&_h1]:font-bold
        [&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-bold
        [&_h3]:mb-2 [&_h3]:mt-3 [&_h3]:font-semibold
        [&_p]:my-2
        [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5
        [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-5
        [&_li]:my-1
        [&_strong]:font-semibold
        [&_hr]:my-4
        [&_pre]:my-3 [&_pre]:overflow-x-auto
        [&_pre]:rounded-lg [&_pre]:bg-gray-900
        [&_pre]:p-4 [&_pre]:text-gray-100
        [&_code]:font-mono [&_code]:text-xs
        [&_table]:w-full [&_table]:border-collapse
        [&_th]:border [&_th]:border-gray-300
        [&_th]:bg-purple-500/10 [&_th]:p-2
        [&_td]:border [&_td]:border-gray-300 [&_td]:p-2">

        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            table: ({ children }) => (
              <div className="my-4 overflow-x-auto">
                <table>{children}</table>
              </div>
            ),
          }}
        >
          {content}
        </ReactMarkdown>

      </div>
    </div>
  );
};

export default AIResponse;