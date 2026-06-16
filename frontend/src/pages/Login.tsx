import { Card, Form, Input, Button, Typography, message } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const onFinish = async (values: { email: string; password: string }) => {
    const result = await signIn(values.email, values.password);
    if (result?.error) {
      message.error('Invalid email or password');
    } else {
      navigate('/');
    }
  };

  return (
    <div className="auth-container">
      <Card className="auth-card" title="Login">
        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="password" label="Password" rules={[{ required: true }]}>
            <Input.Password />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              Sign In
            </Button>
          </Form.Item>
        </Form>
        <Typography.Text>
          Don't have an account? <Link to="/signup">Sign up</Link>
        </Typography.Text>
      </Card>
    </div>
  );
}
