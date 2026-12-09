# Bộ luật luyện tập `training-1`

Người dùng đồng ý ngày 2026-12-09. Đây là hợp đồng hành vi của engine, **không tuyên bố tương đương luật thi đấu chính thức**.

## Bàn và đội hình

11 cột a–k, 12 hàng 1–12; quân đứng ở giao điểm. Biển ở a–b, bờ biển ở c. Sông giữa hàng 6–7, bến cạn tại f/h. Đỏ đi trước, phía dưới. Mỗi bên 19 quân. Đội hình luyện đối xứng ngang, cố định trong `initialState()`; chưa hỗ trợ tự bố trí.

## Đi và bắt

Khoảng cách tính bằng đoạn giữa hai giao điểm. Đường đi ngang, dọc hoặc chéo 45° nếu quân cho phép. Quân cùng bên chặn đích; không chồng quân.

| Quân               | Di chuyển / bắt quân                                                                                                  |
| ------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Tư lệnh            | Đi ngang/dọc không giới hạn trên đường trống; bắt quân chỉ 1 đoạn                                                     |
| Sở chỉ huy         | Không đi, không đánh; có thể bị bắt                                                                                   |
| Bộ binh, Công binh | 1 đoạn ngang/dọc                                                                                                      |
| Dân quân           | 1 đoạn theo 8 hướng                                                                                                   |
| Xe tăng            | 1–2 đoạn ngang/dọc, không vượt quân                                                                                   |
| Pháo binh          | 1–3 đoạn theo 8 hướng; đi cần đường trống, bắt quân được vượt vật cản                                                 |
| Cao xạ             | 1 đoạn ngang/dọc                                                                                                      |
| Tên lửa            | 1–2 đoạn ngang/dọc hoặc 1 đoạn chéo, không vượt quân                                                                  |
| Không quân         | 1–4 đoạn theo 8 hướng, vượt quân; chịu phòng không                                                                    |
| Hải quân           | Đi trên a–c, tối đa 4 đoạn theo 8 hướng trên đường trống; đánh tàu tầm 4, đánh quân khác tầm 3, được bắn vượt vật cản |

Quân bộ và máy bay không dừng trên a–b; bắt mục tiêu ở đó thì giữ nguyên vị trí. Hải quân bắn quân không phải tàu thì giữ nguyên vị trí. Đòn bắt khác chiếm chỗ mục tiêu, trừ máy bay đổi quân trong phòng không. Chưa có lựa chọn ném bom quay lại trên đất liền.

## Sông và phòng không

Pháo, Cao xạ, Tên lửa là quân nặng: nước không bắt quân chỉ vượt sông theo cột f/h hoặc khi Công binh cùng bên ở một trong 8 vị trí kề quân tại lúc xuất phát. Bắt quân không chịu giới hạn vượt sông. Quân di động khác tự vượt theo địa hình cho phép.

Cao xạ/Hải quân bảo vệ vị trí của mình và 8 giao điểm kề. Tên lửa bảo vệ tối đa 2 đoạn ngang/dọc, 1 đoạn chéo. Không quân không bay xuyên giao điểm phòng không địch và không tới ô trống được bảo vệ. Đích có quân địch được bảo vệ thì máy bay và mục tiêu cùng bị loại. Vùng phòng không xét trước đòn đánh; bắt chính quân phòng không vẫn có thể mất máy bay. Không chọn đường vòng trong cùng hành động.

Máy bay không tự bị loại khi đối thủ đưa phòng không tới gần; kiểm tra lúc máy bay hành động. Đây là giới hạn của bản luyện tập.

## An toàn và kết thúc

Mỗi bên một hành động mỗi lượt. Không cho nước khiến Tư lệnh mình bị bắt theo mẫu tấn công, hoặc hai Tư lệnh nhìn thẳng nhau ngang/dọc không có vật chắn. Mẫu tấn công kiểm tra an toàn không tự loại quân bị ghim.

Tư lệnh bị bắt hoặc bên tới lượt hết nước hợp lệ thì thua. Hòa khi thế cờ (loại quân, bên, vị trí, bên tới lượt) lặp 3 lần, 120 lượt liên tiếp không bắt quân, hoặc đạt 400 lượt tổng. Không giới hạn thời gian.

## Chưa áp dụng

Chở quân, tổ hợp nhiều hành động, phong anh hùng, Tư lệnh nhập Sở chỉ huy, tự bố trí/bí mật, điểm thi đấu và mục tiêu chiến lược riêng. Bổ sung cần tăng `RULESET`, thêm tests và quyết định cách xử lý ván cũ.

## Nguồn đối chiếu

- [Ziga](https://zigavn.com/co-tu-lenh): các cơ chế phức tạp và phần chưa áp dụng.
- [Thầy Tùng](https://thaytung.com.vn/THAYTUNG/COTULENH/): tham khảo cách tách bản luật gọn; không sao chép engine/tài nguyên.

File này và `src/content.ts` phải cập nhật cùng engine.
