import Head from 'next/head';
import styles from '../styles/Main.module.css';
import HasteBox from '../components/HasteBox';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import classnames from 'classnames';
import useUser from '../lib/useUser';
import { takeDraft } from '../lib/draft';

export default function Editor() {
  const router = useRouter();
  const user = useUser();
  const [text, setText] = useState('');

  useEffect(() => {
    const draft = takeDraft();
    if (draft) setText(draft);
    else if (typeof router.query.text == 'string') setText(router.query.text);
  }, [router.query.text]);

  return (
    <div>
      <Head>
        <meta property="og:title" content="create a paste on hastebin" />
        <meta property="og:site_name" content="hastebin" />
        <meta
          property="og:description"
          content="hastebin is the prettiest, easiest to use pastebin ever made"
        />
      </Head>
      <HasteBox mode={'edit'} user={user} text={text} setText={setText} />
      <div className={classnames(styles.codeWrapper, styles.editorWrapper)}>
        <div className={styles.prompt} aria-hidden="true">
          {'>'}
        </div>
        <textarea
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          aria-label="Paste text"
          className={classnames(styles.codeEditor, 'mousetrap')}
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoFocus
        />
      </div>
    </div>
  );
}
