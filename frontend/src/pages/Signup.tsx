import { Card, Form, Input, Button, Typography, message } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function Signup() {
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const onFinish = async (values: { email: string; password: string; confirm: string }) => {
    if (values.password !== values.confirm) {
      message.error('Passwords do not match');
      return;
    }
    const result = await signUp(values.email, values.password);
    if (result?.error) {
      message.error('Sign up failed');
    } else {
      message.success('Account created! Please check your email to confirm.');
      navigate('/login');
    }
  };

  return (
    <div className="auth-container">
      <Card className="auth-card" title="Sign Up">
        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="password" label="Password" rules={[{ required: true, min: 6 }]}>
            <Input.Password />
          </Form.Item>
          <Form.Item name="confirm" label="Confirm Password" rules={[{ required: true }]}>
            <Input.Password />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              Sign Up
            </Button>
          </Form.Item>
        </Form>
        <Typography.Text>
          Already have an account? <Link to="/login">Login</Link>
        </Typography.Text>
      </Card>
    </div>
  );
}
