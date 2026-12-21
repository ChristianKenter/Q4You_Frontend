import AuthForm from "../components/auth/AuthForm";

function RegisterPage({ user, onAuthenticated }) {
  return <AuthForm register user={user} onAuthenticated={onAuthenticated} />;
}

export default RegisterPage;
