import { Button, Card, Col, Row, Skeleton, Table, Typography } from 'antd'
import { EyeOutlined, } from '@ant-design/icons';
import { useLoad } from '../../hooks/request'
import { categoriesList, productsList, } from '../../constants/urls'

function Dashboard() {
  const { response: products, loading: productLoading, } = useLoad({ url: productsList })
  const { response: categories, loading: categoriesLoading, } = useLoad({ url: categoriesList })

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
    },
    {
      title: 'User name',
      dataIndex: 'username',
    },
    {
      title: 'User address',
      dataIndex: 'address',
    },
    {
      title: 'Product title',
      dataIndex: 'product',
      render: (products) => <span>{products?.title}</span>
    },
    {
      title: 'Product prices',
      dataIndex: 'product',
      render: (product) => <span>{product?.price} UZS</span>
    },
    {
      title: 'Actions',
      render: (item) => (
        <Button icon={<EyeOutlined />} onClick={() => handleView(item)} />
      )
    },
  ]

  const content = [
    {
      id: 1,
      title: 'Total products',
      loading: productLoading,
      value: products?.length
    },
    {
      id: 2,
      title: 'Total categories',
      loading: categoriesLoading,
      value: categories?.length
    },
  ]
  return (
    <div>
      <Typography.Title>Dashboard</Typography.Title>
      <Row gutter={[12, 12]} style={{}}>
        {content.map(({ id, title, loading, value }) => (
          <Col span={6} key={id}>
            <Card>
              <Typography.Title level={3}>{title}</Typography.Title>
              <Skeleton active paragraph={false} loading={loading}>
                <Typography.Paragraph style={{ fontSize: 18 }}>{value}</Typography.Paragraph>
              </Skeleton>
            </Card>
          </Col>
        ))}
      </Row>

    </div>
  )
}

export default Dashboard