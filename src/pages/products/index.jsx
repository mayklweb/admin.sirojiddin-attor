import React, { useEffect, useState } from 'react';
import { Button, Card, Col, Drawer, Form, Image, Input, InputNumber, Row, Select, Space, Switch, Table, Upload } from 'antd';
import { EditOutlined, DeleteOutlined, UploadOutlined } from '@ant-design/icons';
import { useLoad, usePatchRequest, usePostRequest } from '../../hooks/request';
import { productsPatch, productsList, productsPost, productsDelete, categoriesList } from '../../constants/urls';
import useDeleteModal from '../../hooks/useDeleteModal';
import { slugify } from '../../utils/helpers';
import axios from 'axios';

function Products() {
  const [form] = Form.useForm();
  const postRequest = usePostRequest({ url: productsPost });
  const patchRequest = usePatchRequest();
  const [isUpdate, setIsUpdate] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const deleteModal = useDeleteModal();

  const { response: categories, categoriesLoading } = useLoad({ url: categoriesList });
  const title = Form.useWatch('name', form);

  useEffect(() => {
    if (title && title.length) {
      form.setFieldValue('slug', slugify(title));
    }
  }, [title]);

  const { response: products, loading, request: reload } = useLoad({ url: productsList });

  const columns = [
    {
      title: 'Image',
      dataIndex: 'img',
      render: (image) => <Image src={image} width={80} height={80} style={{ objectFit: 'contain' }} />
    },
    {
      title: 'Price',
      dataIndex: 'price',
      render: (price) => <span>{price.toLocaleString()} sum</span>
    },
    {
      title: 'Is Recommended',
      render: (item) => (
        <Switch
          checked={item.isRecommended}
          checkedChildren="True"
          unCheckedChildren="False"
          onChange={(e) => handleRecommended(e, item.id)}
        />
      )
    },
    {
      title: 'Actions',
      render: (item) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => handleEdit(item)} />
          <Button icon={<DeleteOutlined />} danger onClick={() => deleteModal(productsDelete(item.id), reload)} />
        </Space>
      )
    }
  ];

  const handleRecommended = async (e, id) => {
    const { success } = await patchRequest.request({ url: productsPatch(id), data: { isRecommended: e } });
    if (success) {
      reload();
    }
  };

  const handleEdit = (item) => {
    form.setFieldsValue(item);
    setIsUpdate(item.id);
    setIsModalOpen(true);
  };

const handleFinish = async (values) => {
  try {
    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("price", values.price);
    formData.append("slug", values.slug);
    formData.append("description", JSON.stringify(values.description));

    console.log(values.collection);
    

    // collections ni array ko‘rinishida jo‘natish
    formData.append("collection", JSON.stringify(values.collection));

    // rasmni olish
    if (values.img && values.img.file) {
      // Upload'dan yangi fayl
      formData.append("img", values.img.file.originFileObj);
    } else if (values.img && values.img[0]?.originFileObj) {
      // Agar multiple bo‘lsa
      formData.append("img", values.img[0].originFileObj);
    } else {
      throw new Error("Rasm tanlanmadi");
    }

    const res = await axios.post(
      "https://cp.sirojiddin-attor.uz/api/v1/products/",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      }
    );

    console.log("Yuborildi:", res.data);
    setIsModalOpen(false);
    form.resetFields();
    reload(); // jadvalni yangilash
  } catch (error) {
    console.error("Xatolik:", error.response?.data || error.message);
  }
};


  const handleCancel = () => {
    setIsModalOpen(false);
    setIsUpdate(null);
    form.resetFields();
  };

  const handleSubmit = () => {
    form.submit();
  };

  const handleAdd = () => {
    form.resetFields();
    setIsUpdate(null);
    setIsModalOpen(true);
  };

  // Upload props
  const uploadProps = {
    name: 'file',
    listType: 'picture',
    maxCount: 1,
    onChange(info) {
      if (info.file.status === 'done') {
        const url = info.file.response?.url;
        if (url) {
          form.setFieldValue('img', url);
        }
      }
    }
  };

  return (
    <>
      <Card title="Products" extra={<Button onClick={handleAdd}>+ Add</Button>}>
        <Table dataSource={products} columns={columns} loading={loading} rowKey="id" />

        <Drawer
          title={`${isUpdate ? 'Update' : 'Add'} product`}
          onClose={handleCancel}
          open={isModalOpen}
          width={800}
          extra={<Button onClick={handleSubmit}>{isUpdate ? 'Update' : 'Add'}</Button>}
        >
          <Form layout="vertical" form={form} onFinish={handleFinish}>
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Form.Item label="Name" name="name" rules={[{ required: true, message: 'Name is required' }]}>
                  <Input />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item label="Price" name="price" rules={[{ type: 'number', required: true, message: 'Price is required' }]}>
                  <InputNumber style={{ width: '100%' }} controls={false} />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item name="slug" style={{ display: 'none' }}>
                  <Input disabled />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item label="Image" name="img" rules={[{ required: true, message: 'Image is required' }]}>
                  <Upload
                    {...uploadProps}
                    defaultFileList={
                      form.getFieldValue('img')
                        ? [
                          {
                            uid: '-1',
                            name: 'image.png',
                            status: 'done',
                            url: form.getFieldValue('img')
                          }
                        ]
                        : []
                    }
                  >
                    <Button icon={<UploadOutlined />}>Upload</Button>
                  </Upload>
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item label="Collections" name="collection" rules={[{ required: true, message: 'Collection is required' }]}>
                  <Select
                    loading={categoriesLoading}
                    onChange={(e) => form.setFieldValue('collections', e)}
                    options={categories?.map((item) => ({ value: item.id, label: item.title }))}
                  />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item label="Description" name="description" rules={[{ type: 'string' }]}>
                  <Input.TextArea rows={4} placeholder="..." />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </Drawer>
      </Card>
    </>
  );
}

export default Products;
