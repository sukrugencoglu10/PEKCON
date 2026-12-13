import Link from 'next/link';
import { LEGAL_INFO, LEGAL_PATHS, type LegalDoc } from '@/lib/legal';

export default function LegalPage({
  doc,
  locale,
  current,
}: {
  doc: LegalDoc;
  locale: 'tr' | 'en';
  current: keyof typeof LEGAL_PATHS;
}) {
  const other = current === 'privacy' ? 'cookies' : 'privacy';
  const otherLabel =
    other === 'privacy'
      ? locale === 'en' ? 'Privacy Notice' : 'KVKK Aydınlatma Metni'
      : locale === 'en' ? 'Cookie Policy' : 'Çerez Politikası';

  return (
    <div className="bg-white pt-10 md:pt-14 pb-20">
      <article className="container mx-auto px-4 max-w-3xl text-dark-800">
        <h1 className="text-3xl md:text-4xl font-display font-black text-dark-900 mb-3">{doc.title}</h1>
        <p className="text-sm text-gray-600 mb-8">
          {doc.updatedLabel}: {LEGAL_INFO.lastUpdated[locale]}
        </p>

        <p className="text-base leading-relaxed mb-10">{doc.intro}</p>

        {doc.sections.map((section) => (
          <section key={section.heading} className="mb-10">
            <h2 className="text-xl md:text-2xl font-display font-bold text-dark-900 mb-4">{section.heading}</h2>
            <div className="space-y-4">
              {section.blocks.map((block, i) => {
                if (block.type === 'p') {
                  return (
                    <p key={i} className="text-base leading-relaxed">
                      {block.text}
                    </p>
                  );
                }
                if (block.type === 'list') {
                  return (
                    <ul key={i} className="list-disc pl-6 space-y-2 text-base leading-relaxed">
                      {block.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  );
                }
                return (
                  <div key={i} className="overflow-x-auto rounded-lg border border-gray-200">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-gray-50 text-dark-900">
                        <tr>
                          {block.head.map((h) => (
                            <th key={h} scope="col" className="px-3 py-2.5 font-semibold whitespace-nowrap">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {block.rows.map((row) => (
                          <tr key={row.join('|')}>
                            {row.map((cell, ci) => (
                              <td key={ci} className={`px-3 py-2.5 align-top ${ci === 0 ? 'font-medium text-dark-900' : ''}`}>
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        <p className="border-t border-gray-200 pt-6 text-sm text-gray-600">
          {locale === 'en' ? 'See also: ' : 'Ayrıca bakınız: '}
          <Link href={LEGAL_PATHS[other][locale]} className="text-primary-700 underline hover:text-primary-800">
            {otherLabel}
          </Link>
        </p>
      </article>
    </div>
  );
}
