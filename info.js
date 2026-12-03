/* Sổ xét nghiệm — "Chỉ số này là gì": thông tin cơ bản, ngắn gọn cho từng chỉ số.
   Mỗi mục: [đo gì, khi cao thường gặp, khi thấp thường gặp, lưu ý]. Chuỗi rỗng = không có ý nghĩa đáng kể.
   Chỉ là thông tin tham khảo chung, không thay cho đánh giá của bác sĩ. */
(function (root) {
  const I = {
    // ---- Chỉ số cơ thể ----
    wt: ['Cân nặng cơ thể.', 'Thừa cân, giữ nước (phù).', 'Suy dinh dưỡng, mất nước, bệnh kéo dài.', 'Trẻ em so theo biểu đồ tăng trưởng theo tuổi.'],
    ht: ['Chiều cao cơ thể.', '', 'Trẻ chậm tăng trưởng (so theo tuổi).', 'Trẻ em so theo biểu đồ tăng trưởng.'],
    bmi: ['Chỉ số khối cơ thể = cân nặng (kg) / chiều cao² (m). Người Việt trưởng thành bình thường khoảng 18,5 – 23.', 'Thừa cân (≥ 23), béo phì (≥ 25).', 'Gầy, thiếu cân (< 18,5).', 'Trẻ dưới 18 tuổi phải so theo tuổi và giới, không dùng ngưỡng người lớn.'],
    sbp: ['Huyết áp tâm thu: áp lực máu khi tim co bóp (số trên).', 'Tăng huyết áp (≥ 140 khi đo tại phòng khám), đau, lo lắng.', 'Hạ huyết áp: mất nước, mất máu, do thuốc.', 'Đo lúc nghỉ, ngồi yên 5 phút. Trẻ em có ngưỡng riêng theo tuổi.'],
    dbp: ['Huyết áp tâm trương: áp lực máu khi tim nghỉ giữa hai nhịp (số dưới).', 'Tăng huyết áp (≥ 90).', 'Hạ huyết áp.', ''],
    hr: ['Số nhịp tim mỗi phút. Người lớn lúc nghỉ khoảng 60 – 100.', 'Sốt, đau, thiếu máu, mất nước, lo lắng, cường giáp.', 'Người tập thể thao, do thuốc, suy giáp, rối loạn dẫn truyền tim.', 'Trẻ nhỏ nhịp tim nhanh hơn người lớn.'],

    // ---- Công thức máu ----
    wbc: ['Tổng số bạch cầu: tế bào chống nhiễm trùng.', 'Nhiễm trùng, viêm, dùng corticoid, căng thẳng; hiếm hơn là bệnh máu.', 'Nhiễm virus, do thuốc ức chế miễn dịch/hóa trị, bệnh tủy xương.', 'Xem kèm từng loại bạch cầu để biết nguyên nhân.'],
    neu: ['Tỷ lệ bạch cầu trung tính trong tổng bạch cầu.', 'Nhiễm vi khuẩn, viêm, dùng corticoid.', 'Nhiễm virus, do thuốc.', 'Số tuyệt đối (NEU#) có giá trị hơn tỷ lệ %.'],
    neu_abs: ['Số lượng bạch cầu trung tính: tuyến đầu chống vi khuẩn.', 'Nhiễm vi khuẩn, viêm, dùng corticoid.', 'Giảm sức đề kháng với vi khuẩn; do thuốc ức chế miễn dịch, hóa trị, virus.', 'Dưới 1,0 G/L dễ nhiễm trùng nặng, cần báo bác sĩ.'],
    lym: ['Tỷ lệ tế bào lympho trong tổng bạch cầu.', 'Nhiễm virus.', 'Do thuốc ức chế miễn dịch, corticoid, căng thẳng.', 'Trẻ nhỏ bình thường có tỷ lệ lympho cao hơn người lớn.'],
    lym_abs: ['Số lượng tế bào lympho: miễn dịch chống virus.', 'Nhiễm virus (EBV, CMV…), một số bệnh máu.', 'Do thuốc ức chế miễn dịch, corticoid, nhiễm trùng nặng.', ''],
    mono: ['Tỷ lệ bạch cầu mono trong tổng bạch cầu.', 'Nhiễm trùng kéo dài, giai đoạn hồi phục sau nhiễm trùng.', '', ''],
    mono_abs: ['Số lượng bạch cầu mono: dọn dẹp vi khuẩn, tế bào chết.', 'Nhiễm trùng kéo dài, viêm mạn, hồi phục sau nhiễm trùng.', 'Ít ý nghĩa; có thể do thuốc, bệnh tủy.', ''],
    eos: ['Tỷ lệ bạch cầu ái toan trong tổng bạch cầu.', 'Dị ứng, hen, nhiễm ký sinh trùng (giun sán).', '', ''],
    eos_abs: ['Số lượng bạch cầu ái toan.', 'Dị ứng, hen, chàm, nhiễm giun sán, phản ứng thuốc.', 'Do corticoid; ít ý nghĩa.', ''],
    baso: ['Tỷ lệ bạch cầu ái kiềm trong tổng bạch cầu.', 'Dị ứng; hiếm hơn là bệnh tủy xương.', '', 'Thường rất thấp, thay đổi nhỏ ít ý nghĩa.'],
    baso_abs: ['Số lượng bạch cầu ái kiềm.', 'Dị ứng, viêm mạn; hiếm hơn là bệnh tủy xương.', '', 'Thường rất thấp, thay đổi nhỏ ít ý nghĩa.'],
    ig: ['Tỷ lệ bạch cầu hạt chưa trưởng thành ra máu ngoại vi.', 'Nhiễm trùng nặng, viêm cấp, tủy xương đang tăng sản xuất.', '', 'Tăng nhẹ đơn lẻ thường ít ý nghĩa.'],
    rbc: ['Số lượng hồng cầu: tế bào chở oxy.', 'Mất nước, hút thuốc, sống vùng cao, bệnh tim phổi mạn.', 'Thiếu máu: thiếu sắt, mất máu, bệnh thận, tan máu.', 'Đánh giá thiếu máu chủ yếu dựa vào HGB.'],
    hgb: ['Huyết sắc tố (hemoglobin): chất chở oxy trong hồng cầu. Chỉ số chính để biết có thiếu máu không.', 'Mất nước, hút thuốc, bệnh tim phổi mạn.', 'Thiếu máu: thiếu sắt, mất máu, bệnh thận mạn, do thuốc, tan máu.', 'Ngưỡng khác nhau theo tuổi, giới và khi mang thai.'],
    hct: ['Hematocrit: phần trăm thể tích máu là hồng cầu.', 'Mất nước, tăng hồng cầu.', 'Thiếu máu, truyền dịch nhiều.', 'Thường thay đổi cùng chiều với HGB.'],
    mcv: ['Thể tích trung bình một hồng cầu (hồng cầu to hay nhỏ).', 'Hồng cầu to: thiếu vitamin B12/folate, bệnh gan, do rượu, do một số thuốc.', 'Hồng cầu nhỏ: thiếu sắt, bệnh thalassemia.', 'Giúp tìm nguyên nhân khi có thiếu máu.'],
    mch: ['Lượng huyết sắc tố trung bình trong một hồng cầu.', 'Thường đi cùng hồng cầu to (thiếu B12/folate).', 'Hồng cầu nhược sắc: thiếu sắt, thalassemia.', 'Xem kèm MCV.'],
    mchc: ['Nồng độ huyết sắc tố trung bình trong hồng cầu.', 'Ít gặp; bệnh hồng cầu hình cầu, mẫu bị tan máu.', 'Thiếu sắt, thalassemia.', ''],
    rdw: ['Độ chênh lệch kích thước giữa các hồng cầu.', 'Hồng cầu to nhỏ không đều: thiếu sắt (giai đoạn sớm), thiếu B12/folate, sau truyền máu.', '', 'Xem kèm MCV.'],
    mdw: ['Độ phân bố kích thước bạch cầu mono; máy đời mới dùng để hỗ trợ phát hiện nhiễm trùng nặng.', 'Gợi ý nhiễm trùng toàn thân (nhiễm khuẩn huyết) nếu kèm triệu chứng.', '', 'Chỉ có trên một số máy xét nghiệm.'],
    nrbc: ['Tỷ lệ hồng cầu có nhân trong máu ngoại vi.', 'Thiếu máu nặng, tan máu, bệnh tủy xương, bệnh nặng.', '', 'Bình thường ở người lớn là 0; trẻ sơ sinh có thể có.'],
    nrbc_abs: ['Số lượng hồng cầu có nhân trong máu ngoại vi.', 'Thiếu máu nặng, tan máu, bệnh tủy xương.', '', 'Bình thường là 0 (trừ trẻ sơ sinh).'],
    luc: ['Tỷ lệ tế bào lớn không bắt màu (máy huyết học đời cũ).', 'Nhiễm virus, tế bào lympho hoạt hóa; hiếm hơn là bệnh máu.', '', 'Chỉ có trên một số máy.'],
    luc_abs: ['Số lượng tế bào lớn không bắt màu.', 'Nhiễm virus, tế bào lympho hoạt hóa.', '', 'Chỉ có trên một số máy.'],
    chcm: ['Nồng độ huyết sắc tố trung bình trong hồng cầu, đo trực tiếp (gần giống MCHC).', '', 'Thiếu sắt, thalassemia.', 'Chỉ có trên một số máy.'],
    hdw: ['Độ phân bố nồng độ huyết sắc tố giữa các hồng cầu.', 'Hồng cầu không đều màu: thiếu sắt, tan máu.', '', 'Chỉ có trên một số máy.'],
    ch: ['Lượng huyết sắc tố trong hồng cầu, đo trực tiếp (gần giống MCH).', '', 'Thiếu sắt, thalassemia.', 'Chỉ có trên một số máy.'],
    plt: ['Số lượng tiểu cầu: giúp cầm máu.', 'Sau nhiễm trùng, viêm, thiếu sắt, sau cắt lách; hiếm là bệnh tủy.', 'Dễ bầm, chảy máu: do thuốc, virus, cường lách, bệnh gan, bệnh tủy.', 'Dưới 50 G/L cần thận trọng chảy máu; dưới 20 G/L báo bác sĩ ngay.'],
    mpv: ['Kích thước trung bình của tiểu cầu.', 'Tiểu cầu non nhiều: tủy đang tăng sản xuất (sau mất máu, tiểu cầu bị phá hủy).', 'Tủy sản xuất kém.', 'Xem kèm số lượng tiểu cầu.'],
    pdw: ['Độ chênh lệch kích thước giữa các tiểu cầu.', 'Tiểu cầu to nhỏ không đều.', '', 'Ít ý nghĩa khi đứng riêng.'],

    // ---- Đông máu ----
    pt: ['Thời gian Prothrombin: máu đông nhanh hay chậm (đường đông máu ngoại sinh). Phản ánh chức năng gan tạo yếu tố đông máu.', 'Máu chậm đông: bệnh gan, thiếu vitamin K, dùng thuốc chống đông kháng vitamin K.', '', 'Xem kèm INR.'],
    pt_pct: ['Tỷ lệ Prothrombin so với người bình thường (%).', '', 'Đông máu kém: bệnh gan, thiếu vitamin K, thuốc chống đông.', 'Ngược chiều với PT (giây): PT dài thì PT% thấp.'],
    inr: ['Chỉ số chuẩn hóa của PT, so sánh được giữa các phòng xét nghiệm.', 'Máu chậm đông: thuốc chống đông (warfarin…), bệnh gan, thiếu vitamin K.', '', 'Người uống warfarin có khoảng mục tiêu riêng (thường 2 – 3) do bác sĩ đặt.'],
    pt_ratio: ['Tỷ số PT của người bệnh so với mẫu chứng.', 'Máu chậm đông: bệnh gan, thiếu vitamin K, thuốc chống đông.', '', ''],
    aptt: ['Thời gian Thromboplastin từng phần hoạt hóa: đường đông máu nội sinh.', 'Máu chậm đông: dùng heparin, hemophilia, thiếu yếu tố đông máu, bệnh gan.', '', ''],
    fib: ['Fibrinogen: protein tạo cục máu đông, do gan sản xuất.', 'Viêm, nhiễm trùng, mang thai.', 'Bệnh gan nặng, đông máu rải rác trong lòng mạch, mất máu nhiều.', ''],

    // ---- Đường huyết ----
    glu: ['Đường (glucose) trong máu.', 'Đái tháo đường, tiền đái tháo đường, căng thẳng, do corticoid hoặc thuốc chống thải ghép.', 'Hạ đường huyết: nhịn đói lâu, quá liều thuốc tiểu đường, bệnh gan.', 'Lúc đói: < 5,6 bình thường; 5,6 – 6,9 tiền đái tháo đường; ≥ 7,0 nghi đái tháo đường (cần xét nghiệm lại).'],
    hba1c: ['Đường huyết trung bình trong khoảng 2 – 3 tháng gần nhất.', 'Đường huyết kiểm soát chưa tốt. ≥ 6,5% gợi ý đái tháo đường; 5,7 – 6,4% tiền đái tháo đường.', '', 'Người đang điều trị tiểu đường thường nhắm < 7% (tùy bác sĩ). Thiếu máu có thể làm lệch kết quả.'],

    // ---- Mỡ máu ----
    chol: ['Cholesterol toàn phần trong máu.', 'Tăng nguy cơ xơ vữa, bệnh tim mạch; do ăn uống, di truyền, suy giáp, do một số thuốc.', 'Ít gặp; suy dinh dưỡng, cường giáp, bệnh gan nặng.', 'Nên xem kèm LDL, HDL.'],
    tg: ['Triglycerid: mỡ trung tính trong máu.', 'Ăn nhiều tinh bột, đồ ngọt, rượu bia, béo phì, tiểu đường; ≥ 5,6 dễ gây viêm tụy.', '', 'Nên lấy máu lúc đói 9 – 12 giờ.'],
    hdl: ['HDL: cholesterol "tốt", giúp đưa mỡ ra khỏi thành mạch.', 'Thường là tốt.', 'Tăng nguy cơ tim mạch: ít vận động, hút thuốc, béo phì, tiểu đường.', 'Nam < 1,0 và nữ < 1,3 mmol/L được xem là thấp.'],
    ldl: ['LDL: cholesterol "xấu", bám vào thành mạch gây xơ vữa.', 'Tăng nguy cơ nhồi máu cơ tim, đột quỵ.', '', 'Mục tiêu tùy nguy cơ tim mạch: người có bệnh tim mạch hoặc tiểu đường thường cần thấp hơn nhiều.'],
    nonhdl: ['Non-HDL = Cholesterol toàn phần − HDL: tổng các loại cholesterol gây xơ vữa.', 'Tăng nguy cơ tim mạch.', '', 'Hữu ích khi triglycerid cao.'],
    chol_hdl: ['Tỷ lệ Cholesterol toàn phần / HDL.', 'Tăng nguy cơ tim mạch (thường > 5).', 'Thấp là tốt.', ''],

    // ---- Chức năng gan ----
    ast: ['Men gan AST (GOT): có trong gan, tim, cơ.', 'Tổn thương tế bào gan (viêm gan, gan nhiễm mỡ, do thuốc, rượu); cũng tăng khi tổn thương cơ hoặc tim.', '', 'Xem kèm ALT: AST tăng đơn độc có thể do cơ.'],
    alt: ['Men gan ALT (GPT): đặc hiệu cho gan hơn AST.', 'Tổn thương tế bào gan: viêm gan virus, gan nhiễm mỡ, do thuốc; sau ghép gan cần báo bác sĩ.', '', ''],
    ggt: ['Men GGT: tăng khi ống mật bị ảnh hưởng hoặc gan bị kích thích.', 'Tắc mật, ứ mật, rượu bia, gan nhiễm mỡ, do một số thuốc.', '', 'Xem kèm ALP.'],
    alp: ['Phosphatase kiềm: có trong gan, đường mật và xương.', 'Tắc mật, ứ mật; bệnh xương. Trẻ đang lớn bình thường có ALP cao hơn người lớn.', 'Ít gặp; suy dinh dưỡng, thiếu kẽm.', 'Trẻ em phải so với ngưỡng theo tuổi.'],
    ldh: ['Men LDH: có trong nhiều mô (máu, gan, tim, cơ).', 'Tổn thương mô, tan máu, nhiễm trùng, một số khối u.', '', 'Không đặc hiệu; mẫu máu bị vỡ hồng cầu cũng làm tăng.'],
    bil: ['Bilirubin toàn phần: sắc tố vàng từ hồng cầu cũ, gan xử lý và thải qua mật.', 'Vàng da: bệnh gan, tắc mật, tan máu, vàng da sơ sinh.', '', 'Xem kèm bilirubin trực tiếp để biết nguyên nhân.'],
    bild: ['Bilirubin trực tiếp: phần đã được gan xử lý.', 'Tắc mật, ứ mật, bệnh gan.', '', 'Trực tiếp tăng → nghĩ tới gan, mật; gián tiếp tăng → nghĩ tới tan máu.'],
    prot: ['Protein toàn phần trong máu (albumin + globulin).', 'Mất nước, viêm mạn, bệnh tăng globulin.', 'Suy dinh dưỡng, bệnh gan, mất protein qua thận hoặc ruột.', ''],
    alb: ['Albumin: protein chính do gan sản xuất; phản ánh chức năng gan và dinh dưỡng.', 'Thường do mất nước.', 'Suy dinh dưỡng, bệnh gan mạn, mất protein qua thận (hội chứng thận hư), viêm nặng; gây phù.', ''],
    nh3: ['Amoniac: chất độc từ chuyển hóa đạm, gan có nhiệm vụ khử.', 'Suy gan, bệnh lý chuyển hóa; có thể gây lơ mơ, lú lẫn.', '', 'Mẫu phải giữ lạnh và xét nghiệm ngay, dễ sai số.'],

    // ---- Chức năng thận ----
    ure: ['Urê: chất thải từ chuyển hóa đạm, thải qua thận.', 'Suy thận, mất nước, ăn nhiều đạm, xuất huyết tiêu hóa.', 'Ăn ít đạm, bệnh gan nặng, uống nhiều nước.', 'Xem kèm creatinin.'],
    cre: ['Creatinin: chất thải từ cơ, thải qua thận. Chỉ số chính đánh giá chức năng thận.', 'Thận lọc kém: suy thận, mất nước, do thuốc (kể cả thuốc chống thải ghép).', 'Ít cơ (trẻ nhỏ, người gầy, người già), mang thai.', 'Trẻ em có ngưỡng thấp hơn người lớn; so với các lần trước của chính người đó.'],
    egfr: ['Mức lọc cầu thận ước tính (tính từ creatinin, tuổi, giới). Bình thường ≥ 90.', 'Thường là tốt; trẻ em công thức người lớn có thể cho số rất cao.', 'Chức năng thận giảm: 60 – 89 giảm nhẹ; < 60 kéo dài trên 3 tháng là bệnh thận mạn.', 'Công thức trên phiếu thường dành cho người lớn, trẻ em cần công thức riêng.'],
    ua: ['Acid uric: chất thải từ chuyển hóa purin (thịt đỏ, nội tạng, hải sản, bia).', 'Gút, sỏi thận; do ăn uống, rượu bia, suy thận, thuốc lợi tiểu, thuốc chống thải ghép.', '', 'Tăng không triệu chứng thường chỉ cần điều chỉnh ăn uống.'],

    // ---- Điện giải ----
    na: ['Natri: điện giải chính giữ cân bằng nước trong cơ thể.', 'Mất nước, uống ít nước.', 'Thừa nước, nôn, tiêu chảy, do thuốc lợi tiểu, bệnh tim gan thận; nặng gây lú lẫn, co giật.', ''],
    k: ['Kali: quan trọng cho nhịp tim và hoạt động cơ.', 'Suy thận, do thuốc (thuốc chống thải ghép, ức chế men chuyển), mẫu máu bị vỡ hồng cầu; có thể gây rối loạn nhịp tim.', 'Nôn, tiêu chảy, thuốc lợi tiểu; gây mỏi cơ, chuột rút.', 'Kali cao bất thường nên lấy máu kiểm tra lại.'],
    cl: ['Clo: điện giải đi cùng natri, giúp cân bằng nước và axit – kiềm.', 'Mất nước, toan chuyển hóa, truyền nhiều nước muối.', 'Nôn nhiều, dùng thuốc lợi tiểu.', ''],
    ca: ['Canxi toàn phần: cho xương, cơ, thần kinh, đông máu.', 'Cường cận giáp, thừa vitamin D, một số bệnh ung thư.', 'Thiếu vitamin D, suy cận giáp, albumin máu thấp, suy thận; gây tê tay chân, chuột rút.', 'Albumin thấp làm canxi toàn phần thấp giả; xem canxi ion hóa.'],
    mg: ['Magie: cần cho cơ, thần kinh, nhịp tim.', 'Suy thận, dùng nhiều thuốc chứa magie.', 'Do thuốc chống thải ghép (tacrolimus, cyclosporin), tiêu chảy, thuốc lợi tiểu; gây chuột rút, rối loạn nhịp.', 'Người dùng tacrolimus thường phải uống bù magie.'],
    phos: ['Phospho: cùng canxi tạo xương, tham gia tạo năng lượng.', 'Suy thận, suy cận giáp. Trẻ đang lớn bình thường cao hơn người lớn.', 'Suy dinh dưỡng, thiếu vitamin D, nghiện rượu, do một số thuốc.', 'Trẻ em có ngưỡng riêng theo tuổi.'],
    ca_ion: ['Canxi ion hóa: phần canxi tự do đang hoạt động, chính xác hơn canxi toàn phần.', 'Cường cận giáp, thừa vitamin D.', 'Suy cận giáp, thiếu vitamin D, bệnh nặng.', ''],
    hco3: ['Bicarbonat: phản ánh cân bằng axit – kiềm của máu.', 'Kiềm chuyển hóa: nôn nhiều, do thuốc lợi tiểu.', 'Toan chuyển hóa: suy thận, tiêu chảy, tiểu đường mất kiểm soát.', ''],

    // ---- Nồng độ thuốc ----
    tac: ['Nồng độ thuốc chống thải ghép Tacrolimus trong máu (mức đáy).', 'Nguy cơ tác dụng phụ: hại thận, run tay, tăng đường huyết, tăng kali.', 'Nguy cơ thải ghép.', 'Mức mục tiêu do bác sĩ ghép đặt, thay đổi theo thời gian sau ghép. Lấy máu ngay trước liều thuốc buổi sáng.'],
    csa: ['Nồng độ thuốc chống thải ghép Cyclosporin trong máu.', 'Nguy cơ hại thận, tăng huyết áp, tăng kali.', 'Nguy cơ thải ghép.', 'Mức mục tiêu do bác sĩ ghép đặt. Lấy máu đúng giờ bác sĩ dặn.'],
    mpa: ['Nồng độ Mycophenolic acid (thuốc chống thải ghép Mycophenolate) trong máu.', 'Nguy cơ giảm bạch cầu, tiêu chảy, nhiễm trùng.', 'Nguy cơ thải ghép.', 'Mức mục tiêu do bác sĩ đặt.'],
    evr: ['Nồng độ thuốc chống thải ghép Everolimus trong máu.', 'Nguy cơ tác dụng phụ: loét miệng, mỡ máu cao, protein niệu.', 'Nguy cơ thải ghép.', 'Mức mục tiêu do bác sĩ đặt.'],

    // ---- Miễn dịch ----
    antihbs: ['Kháng thể chống virus viêm gan B (có được nhờ tiêm vắc xin hoặc đã nhiễm và khỏi).', '≥ 10 IU/L: đã có miễn dịch bảo vệ.', '< 10 IU/L: chưa đủ bảo vệ, có thể cần tiêm nhắc.', 'Người ghép tạng thường được bác sĩ đặt mức cao hơn.'],
    hbsag: ['Kháng nguyên bề mặt virus viêm gan B.', 'Dương tính: đang nhiễm virus viêm gan B.', '', 'Âm tính là bình thường.'],
    cmv: ['Tải lượng virus CMV trong máu (PCR).', 'Virus CMV đang hoạt động; người ghép tạng có thể cần điều trị.', '', 'Âm tính hoặc dưới ngưỡng phát hiện là tốt. Bác sĩ theo dõi xu hướng qua các lần.'],
    ebv: ['Tải lượng virus EBV trong máu (PCR).', 'Virus EBV đang hoạt động; người ghép tạng cần theo dõi sát.', '', 'Âm tính hoặc thấp là tốt. Bác sĩ theo dõi xu hướng qua các lần.'],

    // ---- Nước tiểu ----
    u_sg: ['Tỷ trọng nước tiểu: nước tiểu đặc hay loãng.', 'Nước tiểu đặc: uống ít nước, mất nước, có đường hoặc protein trong nước tiểu.', 'Nước tiểu loãng: uống nhiều nước, bệnh thận không cô đặc được.', ''],
    u_ph: ['Độ axit của nước tiểu.', 'Kiềm: nhiễm khuẩn tiết niệu, ăn nhiều rau.', 'Axit: ăn nhiều đạm, tiểu đường mất kiểm soát, mất nước.', 'Thay đổi theo ăn uống, ít ý nghĩa khi đứng riêng.'],
    u_pro: ['Protein trong nước tiểu.', 'Dương tính: thận bị tổn thương (bệnh thận, tiểu đường, tăng huyết áp), sốt, vận động mạnh.', '', 'Bình thường âm tính. Dương tính nhiều lần cần làm thêm xét nghiệm.'],
    u_glu: ['Đường trong nước tiểu.', 'Dương tính: đường huyết cao (tiểu đường), mang thai, bệnh ống thận.', '', 'Bình thường âm tính.'],
    u_ket: ['Ceton trong nước tiểu: sinh ra khi cơ thể đốt mỡ thay đường.', 'Dương tính: nhịn đói lâu, nôn nhiều, tiểu đường mất kiểm soát.', '', 'Bình thường âm tính.'],
    u_bld: ['Hồng cầu (máu) trong nước tiểu.', 'Dương tính: viêm, sỏi đường tiết niệu, bệnh thận, đang có kinh.', '', 'Bình thường âm tính.'],
    u_leu: ['Bạch cầu trong nước tiểu.', 'Dương tính: nhiễm khuẩn hoặc viêm đường tiết niệu.', '', 'Bình thường âm tính. Xem kèm nitrit.'],
    u_nit: ['Nitrit: do một số vi khuẩn trong nước tiểu tạo ra.', 'Dương tính: gợi ý nhiễm khuẩn tiết niệu.', '', 'Âm tính không loại trừ hoàn toàn nhiễm khuẩn.'],

    // ---- Nội tiết ----
    tsh: ['TSH: hormone tuyến yên điều khiển tuyến giáp. Xét nghiệm đầu tiên để kiểm tra tuyến giáp.', 'Suy giáp (tuyến giáp hoạt động kém): mệt, tăng cân, sợ lạnh.', 'Cường giáp: hồi hộp, sụt cân, run tay; hoặc đang uống thuốc tuyến giáp quá liều.', 'Xem kèm FT4. Phụ nữ mang thai có ngưỡng riêng.'],
    ft4: ['FT4: hormone tuyến giáp tự do.', 'Cường giáp.', 'Suy giáp.', 'Xem kèm TSH.'],
    ft3: ['FT3: dạng hormone tuyến giáp hoạt động mạnh.', 'Cường giáp.', 'Suy giáp, bệnh nặng.', 'Xem kèm TSH, FT4.'],
    fer: ['Ferritin: lượng sắt dự trữ trong cơ thể.', 'Viêm, nhiễm trùng, bệnh gan, ứ sắt.', 'Thiếu sắt (thường gặp ở trẻ nhỏ, phụ nữ, bà bầu).', 'Ferritin là protein tăng khi viêm nên có thể che lấp thiếu sắt.'],
    vitd: ['Vitamin D (25-OH): lượng vitamin D dự trữ, cần cho xương và miễn dịch.', 'Thường do uống bổ sung liều cao kéo dài.', '< 20 ng/mL: thiếu; 20 – 30: chưa đủ.', ''],
    cortisol: ['Cortisol: hormone tuyến thượng thận chống căng thẳng, cao nhất vào buổi sáng.', 'Căng thẳng, đang dùng corticoid (thuốc), hội chứng Cushing.', 'Suy tuyến thượng thận; hoặc sau khi ngưng corticoid dùng lâu.', 'Phải lấy máu buổi sáng (khoảng 8 giờ).'],

    // ---- Marker ung thư ----
    afp: ['AFP: protein dùng theo dõi ung thư gan và một số u. Thai nhi và trẻ sơ sinh có AFP cao tự nhiên.', 'Ung thư gan, viêm gan, xơ gan, mang thai; trẻ dưới 1 tuổi bình thường cao.', '', 'Marker ung thư không dùng để chẩn đoán đơn lẻ; bác sĩ theo dõi xu hướng.'],
    cea: ['CEA: marker theo dõi ung thư đại trực tràng và một số ung thư khác.', 'Ung thư, hút thuốc, viêm ruột, bệnh gan.', '', 'Không dùng để chẩn đoán đơn lẻ.'],
    psa: ['PSA: protein của tuyến tiền liệt (nam giới).', 'Phì đại hoặc viêm tuyến tiền liệt, ung thư tuyến tiền liệt.', '', 'Tăng theo tuổi. Không dùng để chẩn đoán đơn lẻ.'],
    ca199: ['CA 19-9: marker theo dõi ung thư tụy, đường mật.', 'Ung thư tụy, đường mật; cũng tăng khi tắc mật, viêm tụy.', '', 'Không dùng để chẩn đoán đơn lẻ.'],
    ca125: ['CA 125: marker theo dõi ung thư buồng trứng.', 'Ung thư buồng trứng; cũng tăng khi lạc nội mạc tử cung, có kinh, mang thai, viêm phúc mạc.', '', 'Không dùng để chẩn đoán đơn lẻ.'],

    // ---- Siêu âm (Doppler gan sau ghép) ----
    sa_ha_psv: ['Vận tốc đỉnh tâm thu của động mạch gan (Doppler).', 'Có thể gặp khi hẹp động mạch gan (dòng chảy nhanh qua chỗ hẹp).', 'Dòng máu động mạch gan yếu.', 'Bác sĩ siêu âm đánh giá cùng RI và SAT.'],
    sa_ha_ri: ['Chỉ số trở kháng động mạch gan (Doppler). Thường khoảng 0,5 – 0,7.', 'Tăng trở kháng: phù nề gan, giai đoạn sớm sau ghép.', 'Có thể gợi ý hẹp động mạch gan phía trước (thường < 0,5).', 'Bác sĩ siêu âm đánh giá cùng PSV và SAT.'],
    sa_ha_sat: ['Thời gian gia tốc tâm thu của động mạch gan (Doppler).', 'Kéo dài (thường > 80 ms) có thể gợi ý hẹp động mạch gan.', '', ''],
    sa_pv_d: ['Đường kính tĩnh mạch cửa (đưa máu từ ruột về gan).', 'Giãn: tăng áp lực tĩnh mạch cửa.', 'Hẹp: có thể gặp ở chỗ nối sau ghép.', ''],
    sa_pv_vpost: ['Vận tốc dòng máu tĩnh mạch cửa sau chỗ nối (sau ghép gan).', 'Tăng nhiều so với trước chỗ nối có thể gợi ý hẹp chỗ nối.', 'Dòng chảy chậm: nguy cơ huyết khối.', 'Bác sĩ so sánh với vận tốc trước chỗ nối.'],
    sa_pv_vpre: ['Vận tốc dòng máu tĩnh mạch cửa trước chỗ nối (sau ghép gan).', '', 'Dòng chảy chậm.', 'Dùng để so sánh với vận tốc sau chỗ nối.'],
    sa_hv_pfv: ['Vận tốc dòng máu tĩnh mạch gan (máu từ gan về tim).', 'Tăng khu trú có thể gợi ý hẹp tĩnh mạch gan.', '', ''],
    sa_hv_vpi: ['Chỉ số dao động vận tốc tĩnh mạch gan (Doppler).', '', 'Phổ dẹt, ít dao động có thể gợi ý hẹp tĩnh mạch gan hoặc gan bị cứng, phù.', ''],
    sa_spleen: ['Chiều dài lách trên siêu âm.', 'Lách to: tăng áp lực tĩnh mạch cửa, nhiễm trùng (EBV…), bệnh máu.', '', 'Trẻ em có ngưỡng theo tuổi.'],

    // ---- Khác ----
    crp: ['CRP: protein tăng khi cơ thể bị viêm hoặc nhiễm trùng.', 'Nhiễm trùng (vi khuẩn thường tăng cao hơn virus), viêm, sau phẫu thuật.', '', 'Bình thường < 5 mg/L. Dùng theo dõi đáp ứng điều trị.'],
  };
  const api = { get: id => I[id] || null, all: I };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SxnInfo = api;
})(typeof window !== 'undefined' ? window : globalThis);
