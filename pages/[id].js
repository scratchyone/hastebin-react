import Head from 'next/head';
import styles from '../styles/Main.module.css';
import HasteBox from '../components/HasteBox';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import hljs from 'highlight.js';
import path from 'path';
import { promises as fs } from 'fs';
import { prisma } from '../components/db';
import { splitHighlighted } from '../lib/lines';
import useUser from '../lib/useUser';

export default function Viewer(props) {
  const router = useRouter();
  const user = useUser();
  useEffect(() => {
    if (router.query.id == 'noscript.md') router.push('/');
  }, [router]);

  return (
    <div>
      <Head>
        <meta property="og:title" content="a paste on hastebin" />
        <meta property="og:site_name" content="hastebin" />
        <meta
          property="og:description"
          content={props.text.length > 100 ? props.text.slice(0, 100) + '...' : props.text}
        />
      </Head>
      <HasteBox mode={'view'} user={props.preset ? null : user} text={props.text} id={props.id} />
      <div
        className={styles.codeWrapper}
        style={{ '--digits': String(props.lines.length).length + 'ch' }}
      >
        <div className={styles.toolbarSpace} />
        <pre className={styles.code}>
          <code className="hljs">
            {props.lines.map((line, index) => (
              <div className={styles.line} key={index}>
                <span className={styles.lineNumber} aria-hidden="true">
                  {index + 1}
                </span>
                {props.highlighted ? (
                  <span
                    className={styles.lineText}
                    dangerouslySetInnerHTML={{ __html: line }}
                  />
                ) : (
                  <span className={styles.lineText}>{line}</span>
                )}
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}

// Highlighting is slow on big pastes; past this they're shown as plain text.
const MAX_HIGHLIGHT = 256 * 1024;

function render(text, id, extension) {
  // Plain text for .txt; otherwise highlight.js, in the language the
  // extension names when it knows it, else whichever it detects. Its output
  // escapes the text, so it is safe to insert as HTML.
  if (extension == 'txt' || text.length > MAX_HIGHLIGHT) {
    return { text, id, lines: text.split('\n'), highlighted: false };
  }
  const result =
    extension && hljs.getLanguage(extension)
      ? hljs.highlight(text, { language: extension, ignoreIllegals: true })
      : hljs.highlightAuto(text);
  return { text, id, lines: splitHighlighted(result.value), highlighted: true };
}

export async function getServerSideProps(context) {
  const name = String(context.params.id);
  const [realId, extension = null] = name.split('.');

  const presetsDirectory = path.join(process.cwd(), 'presets');
  const presets = await fs.readdir(presetsDirectory);
  if (presets.includes(name)) {
    const text = await fs.readFile(path.join(presetsDirectory, name), 'utf8');
    return { props: { ...render(text, realId, extension), preset: true } };
  }

  const paste = await prisma.document.findUnique({
    where: { id: realId },
    select: { text: true },
  });
  if (paste === null) {
    return { redirect: { permanent: false, destination: '/404.md' } };
  }
  return { props: render(paste.text, realId, extension) };
}
