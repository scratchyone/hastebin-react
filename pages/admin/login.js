export default function Login() {
  return null;
}

export function getServerSideProps() {
  return { redirect: { destination: '/api/auth/login?next=/admin', permanent: false } };
}
