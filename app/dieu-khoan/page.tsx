import type { Metadata } from "next";
import Link from "next/link";
import FeedbackLink from "@/components/FeedbackLink";
import Prose from "@/components/Prose";
import { REPORT_FORM } from "@/lib/feedback";
import { formatDateVi } from "@/lib/model-view";

export const metadata: Metadata = {
  title: "Điều khoản sử dụng và miễn trừ trách nhiệm",
  description:
    "Điều khoản sử dụng AnatomyLAP: thông tin chỉ để tham khảo, sơ đồ minh họa, rủi ro khi tự nâng cấp.",
};

const UPDATED = "2026-12-08";

export default function TermsPage() {
  return (
    <Prose>
      <h1>Điều khoản sử dụng và miễn trừ trách nhiệm</h1>
      <p>
        <small>Cập nhật ngày {formatDateVi(UPDATED)}.</small>
      </p>
      <p>
        AnatomyLAP là công cụ tra cứu giúp bạn biết laptop gaming nâng cấp được RAM, SSD M.2 và card Wi-Fi ra
        sao. Khi dùng trang, bạn đồng ý với các điều dưới đây.
      </p>

      <h2>1. Thông tin chỉ để tham khảo</h2>
      <p>
        Thông số được tổng hợp từ tài liệu của hãng, đọc trên máy thật và nguồn tham khảo, mỗi thông số kèm
        nguồn và nhãn độ tin cậy (xem <Link href="/do-tin-cay">Về độ tin cậy dữ liệu</Link>). Dù đã cố gắng
        kiểm tra, thông tin vẫn có thể sai, thiếu, hoặc không đúng với biến thể máy của bạn. Cùng một mã máy,
        các SKU bán ở từng thị trường có thể khác nhau.
      </p>
      <p>
        Trước khi mua linh kiện, hãy đối chiếu với tài liệu chính thức của hãng và với máy thật của bạn. Đừng
        dựa vào thông số gắn nhãn &ldquo;Chưa xác minh&rdquo; hoặc &ldquo;Chưa có dữ liệu&rdquo;.
      </p>

      <h2>2. Sơ đồ là minh họa</h2>
      <p>
        Sơ đồ vị trí linh kiện là hình minh họa sinh từ dữ liệu, không phải bản vẽ kỹ thuật. Vị trí và kích
        thước có thể khác máy thật.
      </p>

      <h2>3. Kết quả kiểm tra tương thích không phải lời bảo đảm</h2>
      <p>
        Kết quả &ldquo;lắp được&rdquo;, &ldquo;có lưu ý&rdquo;, &ldquo;không lắp được&rdquo; hay &ldquo;chưa
        đủ dữ liệu&rdquo; được tính theo bộ quy tắc từ dữ liệu hiện có. Linh kiện có thể vẫn không hoạt động
        vì những lý do ngoài dữ liệu, ví dụ BIOS, firmware, độ dày linh kiện, hoặc lỗi sản xuất.
      </p>

      <h2>4. Tự nâng cấp là rủi ro của bạn</h2>
      <p>
        AnatomyLAP không hướng dẫn tháo lắp. Tự mở nắp lưng hoặc thay linh kiện có thể làm mất bảo hành, hỏng
        máy, hoặc gây nguy hiểm (ví dụ với pin). Hãy đọc tài liệu chính thức của hãng, kiểm tra chính sách bảo
        hành nơi bạn mua máy, hoặc nhờ trung tâm bảo hành. AnatomyLAP không chịu trách nhiệm cho thiệt hại
        phát sinh từ việc sử dụng thông tin trên trang.
      </p>

      <h2>5. Nguồn và thương hiệu của bên thứ ba</h2>
      <p>
        Tên hãng, tên sản phẩm và nhãn hiệu thuộc về chủ sở hữu tương ứng. AnatomyLAP không liên kết với, và
        không được tài trợ hay xác nhận bởi, các hãng được nhắc tới. Tài liệu, ảnh và video của bên thứ ba chỉ
        được ghi tên và đặt liên kết; nội dung tại các liên kết đó thuộc trách nhiệm của trang nguồn.
      </p>

      <h2>6. Dữ liệu truy cập</h2>
      <p>
        Trang dùng Vercel Web Analytics để đếm lượt xem ở dạng tổng hợp. Công cụ này không dùng cookie. Trang
        không yêu cầu tài khoản và không thu thập thông tin cá nhân. Khi bạn gửi phản hồi qua Google Forms, dữ
        liệu bạn nhập được xử lý theo chính sách của Google.
      </p>

      <h2>7. Thay đổi điều khoản</h2>
      <p>
        Điều khoản có thể được cập nhật khi trang thay đổi. Ngày cập nhật ghi ở đầu trang. Tiếp tục dùng trang
        sau khi điều khoản thay đổi nghĩa là bạn đồng ý với bản mới.
      </p>

      <h2>8. Báo sai sót</h2>
      <p>
        Nếu thấy thông tin sai hoặc thiếu, hãy{" "}
        <FeedbackLink
          form={REPORT_FORM}
          track={{ event: "report_click", props: { model: "", place: "content-page" } }}
        >
          báo cho chúng tôi
        </FeedbackLink>
        .
      </p>
    </Prose>
  );
}
