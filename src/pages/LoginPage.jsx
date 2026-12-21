import AuthForm from "../components/auth/AuthForm";

function LoginPage({ user, onAuthenticated, message }) {
  return <AuthForm user={user} onAuthenticated={onAuthenticated} message={message} />;
}

export default LoginPage;
