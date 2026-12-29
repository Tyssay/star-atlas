import { ImportCenter } from "@/modules/import-export/components/import-center";
import { PageHeader } from "@/shared/components/ui";
import { requirePageAdmin } from "@/shared/lib/auth";

export const metadata = { title: "导入中心" };

export default async function ImportPage() {
  await requirePageAdmin();
  return (
    <>
      <PageHeader title="导入中心" description="下载模板、上传 Excel 逐行校验，并确认后将全部有效行写入同一事务。" />
      <ImportCenter />
    </>
  );
}
