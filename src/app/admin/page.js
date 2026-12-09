import AdminClient from '@/components/admin/AdminClient';

export const runtime = 'edge';

/** 服务端外壳：把 searchParams 交给客户端，首帧状态两端一致。 */
export default function AdminPage({ searchParams }) {
  return <AdminClient searchParams={searchParams} />;
}
