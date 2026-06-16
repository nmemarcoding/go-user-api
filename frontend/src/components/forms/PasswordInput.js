import Input from './Input';

function PasswordInput(props) {
  return <Input type="password" autoComplete="current-password" {...props} />;
}

export default PasswordInput;
