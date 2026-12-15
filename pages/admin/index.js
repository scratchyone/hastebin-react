import styles from '../../styles/Main.module.css';
import adminStyles from '../../styles/Admin.module.css';
import HasteBox from '../../components/HasteBox';
import { Fragment, useEffect, useState } from 'react';
import { currentUser } from '../../lib/auth';

export default function Admin({ email }) {
  const [pastes, setPastes] = useState([]);
  useEffect(() => {
    fetch('/api/admin/pastes')
      .then((res) => res.json())
      .then((data) => setPastes(data.pastes || []));
  }, []);

  const signOut = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    location.href = '/';
  };

  const lines = [
    <span key="h" style={{ color: '#e06c75' }}># Admin Panel</span>,
    '',
    <span key="who">
      Signed in as {email}{' '}
      <button className={adminStyles.button} onClick={signOut}>
        [Sign out]
      </button>
    </span>,
    '',
    <span key="p" style={{ color: '#d19a66' }}>## Pastes:</span>,
    '',
    ...pastes.map((paste) => (
      <Fragment key={paste.id}>
        *{' '}
        <a style={{ color: '#61afef' }} href={'/' + paste.id}>
          {paste.id}
        </a>
        : <span style={{ color: '#5c6370' }}>
          {paste.characters} characters, {paste.timestamp}
        </span>
      </Fragment>
    )),
  ];

  return (
    <div>
      <HasteBox mode={'other'} user={{ email }} />
      <div
        className={styles.codeWrapper}
        style={{ '--digits': String(lines.length).length + 'ch' }}
      >
        <div className={styles.toolbarSpace} />
        <pre className={styles.code}>
          <code>
            {lines.map((line, index) => (
              <div className={styles.line} key={index}>
                <span className={styles.lineNumber} aria-hidden="true">
                  {index + 1}
                </span>
                <span className={styles.lineText}>{line}</span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}

export async function getServerSideProps({ req, res }) {
  const user = await currentUser(req, res);
  if (!user) {
    return { redirect: { destination: '/api/auth/login?next=/admin', permanent: false } };
  }
  return { props: { email: user.email } };
}
