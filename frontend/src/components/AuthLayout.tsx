import { Card, Typography } from 'antd';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface AuthLayoutProps {
  title: string;
  children: ReactNode;
  linkText: string;
  linkTo: string;
}

export function AuthLayout({ title, children, linkText, linkTo }: AuthLayoutProps) {
  return (
    <div className="auth-container">
      <Card className="auth-card" title={title}>
        {children}
        <Typography.Text>
          {linkText} <Link to={linkTo}>{linkTo === '/login' ? 'Login' : 'Sign up'}</Link>
        </Typography.Text>
      </Card>
    </div>
  );
}
