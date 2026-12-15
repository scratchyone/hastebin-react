import styles from '../styles/HasteBox.module.css';
import Link from 'next/link';
import classnames from 'classnames';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import mousetrap from 'mousetrap';
import hljs from 'highlight.js';
import { saveDraft, clearDraft } from '../lib/draft';

function signIn(next) {
  location.href = '/api/auth/login?next=' + encodeURIComponent(next);
}

export default function HasteBox({
  mode /* "edit" or "view" or "other" */,
  user /* undefined while loading, then null or { email } */,
  setText,
  text,
  id,
}) {
  const router = useRouter();
  const [status, setStatus] = useState(undefined);
  const [help, setHelp] = useState(undefined);
  const box = useRef(null);

  // Pages leave room for the toolbar beside their first lines.
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver == 'undefined') return;
    const observer = new ResizeObserver(() => {
      const root = document.documentElement.style;
      root.setProperty('--toolbar-width', el.offsetWidth + 'px');
      root.setProperty('--toolbar-height', el.offsetHeight + 'px');
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Hover help only where there is a pointer that hovers; on touch screens
  // a tap would leave it stuck open.
  const hover = (button) => {
    if (window.matchMedia('(hover: hover)').matches) setHelp(button);
  };

  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(undefined), 2500);
    return () => clearTimeout(timer);
  }, [status]);

  const save = async () => {
    if (!text) return;
    if (user === null) {
      saveDraft(text);
      return signIn('/');
    }
    const resp = await fetch('/api/documents', {
      method: 'POST',
      body: JSON.stringify({ text }),
      headers: { 'Content-Type': 'application/json' },
    });
    if (resp.status == 401) {
      saveDraft(text);
      return signIn('/');
    }
    if (!resp.ok) {
      const body = await resp.json().catch(() => ({}));
      return setStatus(body.message || 'Saving failed');
    }
    clearDraft();
    const { key } = await resp.json();
    router.push('/' + key + '.' + (hljs.highlightAuto(text.slice(0, 20000)).language || 'txt'));
  };

  const buttons = [
    {
      name: 'Save',
      hint: user === null ? 'Sign in with Lodestar to save' : undefined,
      class: styles.saveButton,
      shortcut: 'control + s',
      enabled: mode == 'edit' && !!text,
      onClick: save,
    },
    {
      name: 'New',
      class: styles.newButton,
      shortcut: 'control + n',
      enabled: true,
      onClick: () => {
        if (mode == 'edit') {
          clearDraft();
          setText('');
        } else router.push('/');
      },
    },
    {
      name: 'Duplicate & Edit',
      class: styles.editButton,
      shortcut: 'control + d',
      enabled: mode == 'view',
      onClick: () => {
        saveDraft(text);
        router.push('/');
      },
    },
    {
      name: 'Just Text',
      class: styles.rawButton,
      shortcut: 'control + shift + r',
      enabled: mode == 'view',
      onClick: () => {
        // The raw page is not rendered by Next.js, so using a router breaks it as it must be rendered as raw text server side.
        location.href = '/raw/' + id;
      },
    },
    {
      name: 'Copy',
      class: styles.copyButton,
      shortcut: null,
      enabled: mode == 'view',
      onClick: async () => {
        try {
          await navigator.clipboard.writeText(text);
          setStatus('Copied');
        } catch {
          setStatus('Copying failed');
        }
      },
    },
    {
      name: 'Twitter',
      class: styles.tweetButton,
      shortcut: 'control + shift + t',
      enabled: mode == 'view',
      onClick: () => {
        window.open(
          'https://twitter.com/share?url=' + encodeURIComponent(window.location.href),
          '_blank',
          'noopener'
        );
      },
    },
    {
      name: 'Delete',
      class: styles.deleteButton,
      shortcut: null,
      enabled: mode == 'view' && !!user,
      hidden: !user,
      onClick: async () => {
        if (!confirm('Delete this paste for everyone?')) return;
        const resp = await fetch('/api/admin/pastes/' + encodeURIComponent(id), {
          method: 'DELETE',
        });
        if (resp.ok) router.push('/admin');
        else setStatus('Deleting failed');
      },
    },
  ];

  useEffect(() => {
    const bound = buttons.filter((button) => button.shortcut);
    const keys = (button) =>
      ['ctrl', 'command'].map((mod) =>
        button.shortcut.replaceAll('control', mod).replaceAll(' ', '')
      );
    for (const button of bound) {
      for (const key of keys(button)) {
        mousetrap.bind(key, () => {
          if (button.enabled) button.onClick();
          return false;
        });
      }
    }
    return () => {
      for (const button of bound) for (const key of keys(button)) mousetrap.unbind(key);
    };
  });

  const message = status || (help && (help.hint || help.name));
  return (
    <div className={styles.wrapper} ref={box}>
      <div className={styles.logoWrapper}>
        <Link href="/about.md" aria-label="About hastebin">
          <div className={classnames(styles.logo, 'logo')}></div>
        </Link>
      </div>
      <div className={styles.buttonWrapper}>
        {buttons
          .filter((button) => !button.hidden)
          .map((button) => (
            <button
              key={button.name}
              type="button"
              aria-label={button.hint || button.name}
              title={button.hint || button.name}
              aria-disabled={!button.enabled}
              className={classnames(
                button.class,
                styles.button,
                button.enabled || styles.disabled,
                'hastebutton'
              )}
              onMouseOver={() => hover(button)}
              onMouseOut={() => setHelp(undefined)}
              onClick={() => button.enabled && button.onClick()}
            />
          ))}
      </div>
      {message && (
        <div className={styles.buttonHelpWrapper} role="status">
          <div className={styles.buttonHelpName}>{message}</div>
          {!status && help && help.shortcut && (
            <div className={styles.buttonHelpShortcut}>{help.shortcut}</div>
          )}
        </div>
      )}
    </div>
  );
}
