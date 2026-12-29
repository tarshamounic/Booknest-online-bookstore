import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import {
  API_ENDPOINTS,
  GUIDE_MODULES,
  POSTMAN_COLLECTION_JSON,
  SQL_SCHEMA_AND_SEED,
} from '../data/springBootGuide';

function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const METHOD_COLOR: Record<string, string> = {
  GET: 'text-[#1B3B2B]',
  POST: 'text-[#5C3D2E]',
  PUT: 'text-[#7A5B2A]',
  DELETE: 'text-[#8B2E2E]',
};

export function CodeGuideView() {
  const [activeModuleId, setActiveModuleId] = useState<string>(GUIDE_MODULES[0].id);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeModule =
    GUIDE_MODULES.find((mod) => mod.id === activeModuleId) || GUIDE_MODULES[0];

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // Fallback ignored cleanly when clipboard is restricted
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-6 py-12 lg:py-16">
      <div className="flex flex-col gap-6 border-b border-[#E5DBC9] pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#5C3D2E]">
            Step-by-Step Companion Guide
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#1B3B2B] sm:text-4xl">
            Java, Spring Boot & MySQL Blueprint
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5C493D]">
            Use the live storefront above to explore every customer workflow, then follow these
            modules one at a time to build and test your local Java + Spring Boot + MySQL version
            with Postman.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() =>
              downloadTextFile('booknest_schema_and_seed.sql', SQL_SCHEMA_AND_SEED, 'text/sql')
            }
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 bg-[#1B3B2B] px-4 py-2 text-xs font-medium text-[#FBF8F1] hover:bg-[#142D21]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download SQL Script
          </button>
          <button
            type="button"
            onClick={() =>
              downloadTextFile(
                'booknest_postman_collection.json',
                POSTMAN_COLLECTION_JSON,
                'application/json'
              )
            }
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 border border-[#5C3D2E]/40 px-4 py-2 text-xs font-medium text-[#5C3D2E] hover:border-[#1B3B2B] hover:text-[#1B3B2B]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Postman Collection
          </button>
        </div>
      </div>

      {/* Module Selector Tabs */}
      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Learning modules">
        {GUIDE_MODULES.map((mod) => {
          const isActive = mod.id === activeModule.id;
          return (
            <button
              key={mod.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveModuleId(mod.id)}
              className={`min-h-[40px] cursor-pointer px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'bg-[#1B3B2B] text-[#FBF8F1]'
                  : 'border border-[#E0D6C5] bg-[#F3EDE0]/70 text-[#5C493D] hover:border-[#5C3D2E]'
              }`}
            >
              {mod.number}: {mod.title}
            </button>
          );
        })}
      </div>

      {/* Active Module Details */}
      <div className="mt-8">
        <h2 className="font-serif text-2xl font-semibold text-[#1B3B2B]">
          {activeModule.number} — {activeModule.title}
        </h2>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-[#5C493D]">
          {activeModule.summary}
        </p>

        <div className="mt-6 space-y-6">
          {activeModule.files.map((file) => {
            const copyKey = `${activeModule.id}-${file.path}`;
            const copied = copiedKey === copyKey;
            return (
              <div key={copyKey} className="overflow-hidden border border-[#D8CCB6] bg-[#241D18]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3D3129] bg-[#1B1511] px-4 py-3">
                  <div>
                    <p className="font-mono text-xs font-medium text-[#F3EDE0]">{file.path}</p>
                    <p className="mt-0.5 text-xs text-[#C7B8A8]">{file.purpose}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopy(copyKey, file.code)}
                    className="inline-flex cursor-pointer items-center gap-1.5 border border-[#5C493D] px-3 py-1.5 text-xs font-medium text-[#F3EDE0] hover:bg-[#352A23]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <pre className="max-h-[460px] overflow-auto p-5 font-mono text-xs leading-relaxed text-[#F5EFE4]">
                  <code>{file.code}</code>
                </pre>
              </div>
            );
          })}
        </div>
      </div>

      {/* REST API Reference Table */}
      <div className="mt-16 border-t border-[#E5DBC9] pt-12">
        <h2 className="font-serif text-2xl font-semibold text-[#1B3B2B]">
          REST API Documentation & Postman Reference
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-[#5C493D]">
          Import the downloadable Postman collection above, run <code className="font-mono text-xs">POST /api/auth/register</code> followed by{' '}
          <code className="font-mono text-xs">POST /api/auth/login</code> (Postman stores the session cookie automatically), then test each customer endpoint.
        </p>

        <div className="mt-6 overflow-x-auto border border-[#E0D6C5]">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E0D6C5] bg-[#F3EDE0] text-xs font-semibold text-[#2A1F18]">
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Endpoint</th>
                <th className="px-4 py-3">Access</th>
                <th className="px-4 py-3">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE3D3] bg-[#FBF8F1]">
              {API_ENDPOINTS.map((ep) => (
                <tr key={`${ep.method}-${ep.path}`}>
                  <td className={`px-4 py-3 font-mono text-xs font-semibold ${METHOD_COLOR[ep.method]}`}>
                    {ep.method}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[#2A1F18]">{ep.path}</td>
                  <td className="px-4 py-3 text-xs text-[#5C493D]">{ep.auth}</td>
                  <td className="px-4 py-3 text-xs text-[#46362C]">{ep.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Setup Checklist */}
      <div className="mt-14 border-t border-[#E5DBC9] pt-10">
        <h2 className="font-serif text-2xl font-semibold text-[#1B3B2B]">
          Local Setup Instructions
        </h2>
        <ol className="mt-5 grid grid-cols-1 gap-6 text-sm text-[#46362C] md:grid-cols-3">
          <li className="border border-[#E5DBC9] bg-[#F3EDE0]/50 p-5">
            <p className="font-serif text-base font-semibold text-[#1B3B2B]">1. Prepare MySQL</p>
            <p className="mt-2 text-xs leading-relaxed">
              Install MySQL 8+, open MySQL Workbench, and execute <code className="font-mono">booknest_schema_and_seed.sql</code> to create all seven tables and load sample books.
            </p>
          </li>
          <li className="border border-[#E5DBC9] bg-[#F3EDE0]/50 p-5">
            <p className="font-serif text-base font-semibold text-[#1B3B2B]">2. Start Spring Boot</p>
            <p className="mt-2 text-xs leading-relaxed">
              Set <code className="font-mono">DB_USER</code> and <code className="font-mono">DB_PASSWORD</code> environment variables, then run <code className="font-mono">mvn spring-boot:run</code> on port 8080.
            </p>
          </li>
          <li className="border border-[#E5DBC9] bg-[#F3EDE0]/50 p-5">
            <p className="font-serif text-base font-semibold text-[#1B3B2B]">3. Test in Postman</p>
            <p className="mt-2 text-xs leading-relaxed">
              Import the Postman JSON collection, register a customer, log in, add books to your cart, place an order, and verify rows inside MySQL.
            </p>
          </li>
        </ol>
      </div>
    </section>
  );
}
