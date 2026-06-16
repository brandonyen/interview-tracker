import { useEffect, useState } from 'react';
import { Card, Table, Button, Modal, Form, Input, Select, Space, Tag, DatePicker, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { getApplications, createApplication, updateApplication, deleteApplication } from '../services/api';
import type { Application } from '../types';

const statusColors: Record<string, string> = {
  Applied: 'blue',
  Interviewing: 'orange',
  Offer: 'green',
  Rejected: 'red',
};

export function Applications() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<Application | null>(null);
  const [search, setSearch] = useState('');
  const [form] = Form.useForm();

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const data = await getApplications();
        setApplications(data);
      } catch {
        message.error('Failed to fetch applications');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const openCreateModal = () => {
    setEditingApp(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEditModal = (app: Application) => {
    setEditingApp(app);
    form.setFieldsValue({
      ...app,
      application_date: app.application_date ? dayjs(app.application_date) : null,
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteApplication(id);
      message.success('Application deleted');
      setApplications(prev => prev.filter(a => a.id !== id));
    } catch {
      message.error('Failed to delete application');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const payload = {
        ...values,
        application_date: values.application_date?.format('YYYY-MM-DD') || null,
      };
      if (editingApp) {
        await updateApplication(editingApp.id, payload);
        message.success('Application updated');
      } else {
        await createApplication(payload);
        message.success('Application created');
      }
      setModalOpen(false);
      const data = await getApplications();
      setApplications(data);
    } catch {
      message.error('Failed to save application');
    }
  };

  const filteredApps = applications.filter(
    (app) =>
      app.company.toLowerCase().includes(search.toLowerCase()) ||
      app.position.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { title: 'Company', dataIndex: 'company', key: 'company', sorter: (a: Application, b: Application) => a.company.localeCompare(b.company) },
    { title: 'Position', dataIndex: 'position', key: 'position', sorter: (a: Application, b: Application) => a.position.localeCompare(b.position) },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => <Tag color={statusColors[status] || 'default'}>{status}</Tag>,
      sorter: (a: Application, b: Application) => a.status.localeCompare(b.status),
    },
    {
      title: 'Date',
      dataIndex: 'application_date',
      key: 'application_date',
      render: (date: string | null) => date || '-',
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: unknown, record: Application) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => openEditModal(record)} />
          <Popconfirm title="Delete this application?" onConfirm={() => handleDelete(record.id)}>
            <Button icon={<DeleteOutlined />} danger />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="page-container">
      <Card
        title="My Applications"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
            Add Application
          </Button>
        }
      >
        <Input
          placeholder="Search by company or position..."
          prefix={<SearchOutlined />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ marginBottom: 16, width: 300 }}
        />
        <Table
          dataSource={filteredApps}
          columns={columns}
          rowKey="id"
          loading={loading}
        />
      </Card>

      <Modal
        title={editingApp ? 'Edit Application' : 'Add Application'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="company" label="Company" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="position" label="Position" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="status" label="Status" rules={[{ required: true }]}>
            <Select>
              <Select.Option value="Applied">Applied</Select.Option>
              <Select.Option value="Interviewing">Interviewing</Select.Option>
              <Select.Option value="Offer">Offer</Select.Option>
              <Select.Option value="Rejected">Rejected</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="application_date" label="Application Date">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="notes" label="Notes">
            <Input.TextArea rows={4} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
