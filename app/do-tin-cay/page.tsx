import type { Metadata } from "next";
import ConfidenceBadge from "@/components/ConfidenceBadge";
import FeedbackLink from "@/components/FeedbackLink";
import Prose from "@/components/Prose";
import { CONFIDENCE_HINT, CONFIDENCE_REQUIREMENT } from "@/lib/confidence";
import { REPORT_FORM } from "@/lib/feedback";
import { SOURCE_KIND_LABEL } from "@/lib/model-view";
import { CONFIDENCE_LEVELS } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Về độ tin cậy dữ liệu",
  description:
    "AnatomyLAP thu thập thông số laptop từ đâu, bốn nhãn độ tin cậy nghĩa là gì, và vì sao có thông số ghi “chưa có dữ liệu”.",
};

/** Mô tả từng loại nguồn: dùng cho việc gì và giới hạn ra sao. */
const SOURCE_KIND_USE: Record<keyof typeof SOURCE_KIND_LABEL, string> = {
  "vendor-doc":
    "Trang thông số, sách hướng dẫn, datasheet của hãng. Đáng tin nhất, nhưng phải đúng mã máy và SKU.",
  "own-reading":
    "Đọc trên máy thật bằng BIOS, HWiNFO, CPU-Z, hoặc mở nắp lưng khi chủ máy đồng ý. Ảnh chụp lưu nội bộ làm bằng chứng.",
  teardown: "Bài tháo máy của trang sửa chữa. Dùng để tham khảo số khe và vị trí; không dùng lại ảnh.",
  video: "Video tháo máy hoặc nâng cấp. Chỉ tham khảo và ghi link, không dùng lại hình ảnh.",
  forum: "Bài viết trên diễn đàn của người dùng. Cần thêm nguồn độc lập khác mới được tính.",
  other: "Nguồn khác, ghi rõ trong tên nguồn.",
};

export default function ConfidencePage() {
  return (
    <Prose>
      <h1>Về độ tin cậy dữ liệu</h1>
      <p>
        Mỗi thông số trên AnatomyLAP, ví dụ &ldquo;số khe RAM&rdquo; hay &ldquo;thế hệ PCIe của khe
        SSD&rdquo;, đều có nhãn độ tin cậy riêng và danh sách nguồn. Hai thông số của cùng một máy có thể có
        nhãn khác nhau.
      </p>

      <h2>Bốn nhãn độ tin cậy</h2>
      <dl>
        {CONFIDENCE_LEVELS.map((level) => (
          <div key={level}>
            <dt>
              <ConfidenceBadge level={level} />
            </dt>
            <dd>
              {CONFIDENCE_HINT[level]}
              <br />
              <small>Điều kiện: {CONFIDENCE_REQUIREMENT[level]}</small>
            </dd>
          </div>
        ))}
      </dl>

      <h2>Dữ liệu được thu thập từ đâu</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Loại nguồn</th>
            <th scope="col">Dùng cho việc gì</th>
          </tr>
        </thead>
        <tbody>
          {(Object.keys(SOURCE_KIND_USE) as (keyof typeof SOURCE_KIND_USE)[]).map((kind) => (
            <tr key={kind}>
              <th scope="row">{SOURCE_KIND_LABEL[kind]}</th>
              <td>{SOURCE_KIND_USE[kind]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        AnatomyLAP tự viết nội dung và tự vẽ sơ đồ. Ảnh, video và văn bản của bên thứ ba thuộc về chủ sở hữu;
        trang chỉ ghi tên nguồn và đặt liên kết.
      </p>

      <h2>Những quy tắc luôn áp dụng</h2>
      <ul>
        <li>
          Không có nguồn thì không điền giá trị. Thông số đó hiển thị là &ldquo;Chưa có dữ liệu&rdquo;, không
          đoán.
        </li>
        <li>
          Khi các nguồn mâu thuẫn, cả hai giá trị được ghi vào phần ghi chú và thông số được gắn nhãn
          &ldquo;Chưa xác minh&rdquo; cho đến khi kiểm tra lại được.
        </li>
        <li>
          Bộ kiểm tra tương thích không bao giờ kết luận &ldquo;lắp được&rdquo; dựa trên thông số chưa xác
          minh hoặc chưa có dữ liệu. Trường hợp đó, kết quả là &ldquo;chưa đủ dữ liệu&rdquo;.
        </li>
        <li>Mỗi kết quả kiểm tra mang nhãn thấp nhất trong các thông số đã dùng để ra kết quả.</li>
        <li>
          Vị trí linh kiện trên sơ đồ cũng có nhãn riêng. Vị trí chưa xác minh được vẽ mờ, viền nét đứt và có
          dấu cảnh báo. Kích thước khối RAM, SSD, Wi-Fi lấy theo chuẩn công nghiệp (SODIMM, M.2).
        </li>
        <li>Trang không hướng dẫn tháo lắp; chỉ dẫn tới tài liệu chính thức của hãng.</li>
      </ul>

      <h2>Thấy thông tin sai hoặc thiếu?</h2>
      <p>
        Hãy{" "}
        <FeedbackLink
          form={REPORT_FORM}
          track={{ event: "report_click", props: { model: "", place: "content-page" } }}
        >
          báo cho chúng tôi
        </FeedbackLink>
        . Mỗi báo cáo được đối chiếu lại với nguồn trước khi sửa dữ liệu; thông số chỉ được nâng nhãn khi có
        đủ nguồn theo các điều kiện ở trên.
      </p>
    </Prose>
  );
}
