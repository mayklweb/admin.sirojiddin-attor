import React, { useEffect, useState } from 'react'
import { Button, Card, Col, Form, Input, Row, Space, Switch, Table } from 'antd'
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useLoad, usePatchRequest, usePostRequest } from '../../hooks/request'
import { categoriesDelete, categoriesList, categoriesPatch, categoriesPost } from '../../constants/urls'
import { isUrlValid, slugify } from '../../utils/helpers'
import useDeleteModal from '../../hooks/useDeleteModal'
function Categories() {

  const [form] = Form.useForm()
  const name = Form.useWatch('name', form)
  const postRequest = usePostRequest({ url: categoriesPost })
  const patchRequest = usePatchRequest()
  const [isUpdate, setIsUpdate] = useState(null)
  const deleteModal = useDeleteModal()

  const { response: categories, loading, request: reload } = useLoad({ url: categoriesList })

  const recommendedCategories = categories?.filter(item => item.isRecommended)


  const columns = [
    {
      title: 'Id',
      dataIndex: 'id',
    },
    {
      title: 'Title',
      dataIndex: 'name',
    },
    {
      title: 'Slug',
      dataIndex: 'slug',
    },
    {
      title: 'Is Recommended',
      render: (item) => (
        <Switch
          checkedChildren='True'
          unCheckedChildren="False"
          defaultChecked={item.isRecommended}
          onChange={(e) => handleRecommended(e, item.id)}
          disabled={recommendedCategories.length >= 2 && !recommendedCategories.find(el => el.id === item.id)}
        />
      )
    },
    {
      title: 'Actions',
      render: (item) => (
        <Space>
          <Button icon={<EditOutlined />} disabled={isUpdate} onClick={() => handleEdit(item)} />
          <Button icon={<DeleteOutlined />} disabled={isUpdate} danger onClick={() => deleteModal(categoriesDelete(item.id), reload)} />
        </Space>
      )
    }
  ]

  const handleRecommended = async (e, id) => {
    const { success } = await patchRequest.request({ url: categoriesPatch(id), data: { isRecommended: e } })
    if (success) {
      reload()
    }
  }

  const handleEdit = (item) => {
    form.setFieldsValue(item)
    setIsUpdate(item.id)
  }

  const handleFinish = async (data) => {
    const { success } = isUpdate ? await patchRequest.request({ url: categoriesPatch(isUpdate), data }) : await postRequest.request({ data })
    if (success) {
      reload()
      form.resetFields()
      setIsUpdate(null)
    }
  }

  const handleCanel = () => {
    setIsUpdate(null)
    form.resetFields()
  }

  useEffect(() => {
    if (name && name.length) {
      form.setFieldValue('slug', slugify(name))
    }
  }, [name])

  return (
    <>
      <Card title='Categories'>
        <Row gutter={[16, 16]} >
          <Col span={8} style={{ borderRight: '1px solid #f0f0f0' }} >
            <Form onFinish={handleFinish} layout='vertical' form={form} >
              <Form.Item label="Title" name='name' rules={[{ required: true, message: 'maydon bosh' }]} >
                <Input placeholder='Smartphones..' />
              </Form.Item>
              <Form.Item label="Slug" name='slug' >
                <Input placeholder='smartphones..' disabled value={name} />
              </Form.Item>
              <Space>
                <Button type='primary' htmlType='submit' loading={loading} >{isUpdate ? 'Update' : 'Create'} category</Button>
                {isUpdate ? <Button onClick={handleCanel}>Cancel</Button> : null}
              </Space>
            </Form>
          </Col>

          <Col span={16} >
            <Table dataSource={categories} columns={columns} loading={loading} rowKey='id' ></Table>
          </Col>
        </Row>
      </Card>
    </>
  )
}

export default Categories