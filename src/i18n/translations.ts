export type Locale = "vi" | "en";

export type ServiceCategoryKey =
  | "care_gel"
  | "extension"
  | "art_nailbox"
  | "spa_combo";

export interface ServiceItem {
  id: string;
  category: ServiceCategoryKey;
  name: string;
  price: string;
  duration: string;
  description: string;
  badge?: string;
}

export interface RitualStep {
  number: string;
  subtitle: string;
  title: string;
  description: string;
  detail: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  styleTag: string;
  serviceHint: string;
  finish: string;
  palette: [string, string, string];
  motif:
    | "pearl-glazed"
    | "micro-french"
    | "cat-eye"
    | "champagne-ombre"
    | "rose-marble"
    | "botanical-gold";
}

export interface TranslationSchema {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    services: string;
    studio: string;
    ritual: string;
    gallery: string;
    booking: string;
    bookNow: string;
    openMenu: string;
    closeMenu: string;
  };
  studio: {
    eyebrow: string;
    title: string;
    subtitle: string;
    dragHint: string;
    shapeLabel: string;
    colorLabel: string;
    finishLabel: string;
    frenchTipLabel: string;
    skinLabel: string;
    bookDesignCta: string;
    shapes: {
      almond: string;
      coffin: string;
      square: string;
      stiletto: string;
      short_round: string;
    };
    finishes: {
      glossy_gel: string;
      syrup_jelly: string;
      glazed_pearl: string;
      velvet_cat_eye: string;
    };
    angles: {
      front: string;
      side: string;
      closeup: string;
      top: string;
    };
    lights: {
      daylight: string;
      studio: string;
      evening: string;
    };
  };
  hero: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2: string;
    headlineAccent: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    scrollHint: string;
    trustItems: { label: string; value: string }[];
    featuredNoteTitle: string;
    featuredNoteDesc: string;
  };
  services: {
    eyebrow: string;
    title: string;
    subtitle: string;
    bookThis: string;
    priceNote: string;
    categories: Record<ServiceCategoryKey, string>;
    items: ServiceItem[];
  };
  ritual: {
    eyebrow: string;
    title: string;
    subtitle: string;
    steps: RitualStep[];
  };
  gallery: {
    eyebrow: string;
    title: string;
    subtitle: string;
    bookLook: string;
    items: GalleryItem[];
  };
  booking: {
    eyebrow: string;
    title: string;
    subtitle: string;
    hoursLabel: string;
    addressLabel: string;
    promiseTitle: string;
    promises: string[];
    fields: {
      name: string;
      phone: string;
      service: string;
      servicePlaceholder: string;
      date: string;
      time: string;
      timePlaceholder: string;
      guests: string;
      notes: string;
      notesPlaceholder: string;
    };
    guestOptions: { value: string; label: string }[];
    submitIdle: string;
    submitLoading: string;
    successTitle: string;
    successDesc: string;
    successNewBooking: string;
    errorTitle: string;
    errorGeneric: string;
    errorNoConfig: string;
    iframeNotice: string;
    retryBannerTitle: string;
    retryBannerDesc: string;
    retryButton: string;
    dismissButton: string;
    antiSpam: {
      tooFast: string;
      cooldownActive: string;
      blockedTitle: string;
    };
    validation: {
      nameRequired: string;
      phoneInvalid: string;
      serviceRequired: string;
      dateInvalid: string;
      timeInvalid: string;
    };
  };
  footer: {
    tagline: string;
    hoursTitle: string;
    hoursEveryday: string;
    contactTitle: string;
    navigationTitle: string;
    copyright: string;
  };
  floating: {
    zaloLabel: string;
    callLabel: string;
    bookLabel: string;
  };
}

export const TRANSLATIONS: Record<Locale, TranslationSchema> = {
  vi: {
    meta: {
      title: "demo Nail Atelier — Nghệ Thuật Chăm Sóc Móng & Đặt Lịch",
      description:
        "Tiệm nail phong cách Quiet Luxury tại trung tâm TP.HCM. Sơn gel Nhật/Hàn, úp móng Gel-X, Nail Art tinh tế & Nailbox thiết kế riêng. Đặt lịch online nhanh trong 30 giây.",
    },
    nav: {
      services: "Dịch vụ & Giá",
      studio: "Thử Móng 3D",
      ritual: "Quy trình",
      gallery: "Bộ sưu tập",
      booking: "Đặt lịch",
      bookNow: "Đặt lịch ngay",
      openMenu: "Mở menu",
      closeMenu: "Đóng menu",
    },
    studio: {
      eyebrow: "3D / 4D NAIL STUDIO · XOAY 360°",
      title: "Thử Màu & Dáng Móng Trực Tiếp",
      subtitle:
        "Kéo xoay bàn tay mẫu 360°, phối màu sơn, chất liệu và ánh sáng thực tế trước khi đến tiệm — bấm 1 nút để gửi thẳng mẫu vừa phối vào lịch hẹn.",
      dragHint: "Kéo để xoay 360°",
      shapeLabel: "1. Chọn dáng móng",
      colorLabel: "2. Chọn màu sơn",
      finishLabel: "3. Chọn chất liệu & hiệu ứng",
      frenchTipLabel: "Thêm viền đầu móng Micro-French trắng",
      skinLabel: "4. Tông da tay mẫu",
      bookDesignCta: "Đặt lịch với bộ móng vừa phối",
      shapes: {
        almond: "Almond (Hạnh nhân)",
        coffin: "Coffin (Thon vuông)",
        square: "Square (Vuông)",
        stiletto: "Stiletto (Nhọn)",
        short_round: "Short (Ngắn tự nhiên)",
      },
      finishes: {
        glossy_gel: "Sơn Gel Bóng",
        syrup_jelly: "Sơn Thạch Trong",
        glazed_pearl: "Tráng Gương Ngọc Trai",
        velvet_cat_eye: "Mắt Mèo Ánh Lụa",
      },
      angles: {
        front: "Chính diện",
        side: "Góc nghiêng",
        closeup: "Cận cảnh",
        top: "Từ trên",
      },
      lights: {
        daylight: "Ban ngày",
        studio: "Studio",
        evening: "Tiệc tối",
      },
    },
    hero: {
      eyebrow: "QUIET LUXURY NAIL STUDIO · SÀI GÒN",
      headlineLine1: "Chạm Khẽ Vẻ Đẹp",
      headlineLine2: "Tinh Tế Trên",
      headlineAccent: "Từng Đầu Ngón Tay",
      subtitle:
        "Không gian chăm sóc móng tĩnh tại với dòng sơn gel hữu cơ Nhật – Hàn, kỹ thuật cắt da chuẩn Nga và thiết kế nail nghệ thuật độc bản dành riêng cho bạn.",
      ctaPrimary: "Đặt lịch hẹn ngay",
      ctaSecondary: "Xem bảng giá dịch vụ",
      scrollHint: "Cuộn để khám phá",
      trustItems: [
        { value: "4.9 ★", label: "520+ đánh giá Google" },
        { value: "100%", label: "Sơn gel Nhật & Hàn chính hãng" },
        { value: "1:1", label: "Khử trùng dụng cụ chuẩn y khoa" },
      ],
      featuredNoteTitle: "Ưu đãi đặt lịch trước",
      featuredNoteDesc:
        "Giảm 10% tổng hóa đơn & miễn phí tháo sơn gel cũ khi đặt hẹn online.",
    },
    services: {
      eyebrow: "MENU DỊCH VỤ & BẢNG GIÁ",
      title: "Minh Bạch Từng Liệu Trình",
      subtitle:
        "Mọi gói dịch vụ đều bao gồm tư vấn form móng, vệ sinh dụng cụ tiệt trùng riêng biệt và dưỡng biểu bì tinh dầu hoa trà.",
      bookThis: "Chọn dịch vụ này",
      priceNote:
        "* Giá đã bao gồm cắt da cơ bản & dưỡng ẩm. Thợ sẽ báo giá chi tiết trước khi thực hiện các mẫu vẽ cầu kỳ.",
      categories: {
        care_gel: "Chăm sóc & Sơn Gel",
        extension: "Úp Móng & Đắp Bột",
        art_nailbox: "Nail Art & Nailbox",
        spa_combo: "Combo Spa Thư Giãn",
      },
      items: [
        {
          id: "russian-manicure",
          category: "care_gel",
          name: "Chăm sóc móng chuẩn Nga (Russian Manicure)",
          price: "120.000đ",
          duration: "40 phút",
          description:
            "Làm sạch biểu bì tỉ mỉ bằng đầu mài chuyên dụng, dũa form chuẩn và dưỡng dầu phục hồi.",
        },
        {
          id: "signature-gel",
          category: "care_gel",
          name: "Sơn Gel Trơn / Sơn Thạch Hàn Quốc",
          price: "160.000đ",
          duration: "50 phút",
          description:
            "Bảng màu 250+ tone nude, cashmere, thạch trong suốt và mắt mèo ánh lụa bền màu 3–4 tuần.",
          badge: "Được yêu thích",
        },
        {
          id: "biab-builder",
          category: "care_gel",
          name: "Sơn Cứng Móng / Tạo Cầu BIAB",
          price: "220.000đ",
          duration: "60 phút",
          description:
            "Gia cố nền móng thật mỏng yếu bằng lớp Builder Gel tạo độ cong tự nhiên, hạn chế gãy tách.",
        },
        {
          id: "gel-x-extension",
          category: "extension",
          name: "Úp Móng Gel-X Cao Cấp",
          price: "290.000đ",
          duration: "75 phút",
          description:
            "Nối dài móng tự nhiên bằng tip Soft Gel siêu nhẹ, ôm khít bề mặt, không gây nặng tay.",
          badge: "Best Seller",
        },
        {
          id: "polygel-extension",
          category: "extension",
          name: "Đắp Polygel / Đắp Bột Form Tự Chọn",
          price: "380.000đ",
          duration: "90 phút",
          description:
            "Tạo form Almond, Coffin hoặc Stiletto sắc nét, bền chắc, phù hợp cho thiết kế đính đá.",
        },
        {
          id: "signature-nail-art",
          category: "art_nailbox",
          name: "Gói Nail Art Thiết Kế (Ombre / Tráng Gương / Vẽ French)",
          price: "280.000đ",
          duration: "80 phút",
          description:
            "Thiết kế tinh giản chuẩn editorial: tráng gương ngọc trai, micro-French, ẩn xà cừ hoặc vẽ tay.",
          badge: "Signature",
        },
        {
          id: "custom-nailbox",
          category: "art_nailbox",
          name: "Nailbox Thiết Kế Thủ Công Theo Size Tay",
          price: "260.000đ",
          duration: "Đo size 15 phút",
          description:
            "Vẽ tay 100% bằng sơn gel salon, kèm bộ keo dán, miếng dán silicon & dũa mini, tái sử dụng nhiều lần.",
        },
        {
          id: "botanical-pedicure",
          category: "spa_combo",
          name: "Combo Chà Gót Hồng & Spa Chân Thảo Mộc",
          price: "240.000đ",
          duration: "65 phút",
          description:
            "Ngâm chân muối hồng hoa cúc, tẩy tế bào chết, chà gót mịn màng và massage thư giãn.",
        },
        {
          id: "lumiere-full-ritual",
          category: "spa_combo",
          name: "demo Full Ritual (Tay + Chân + Sơn Gel)",
          price: "490.000đ",
          duration: "110 phút",
          description:
            "Trọn gói chăm sóc tay & chân cao cấp kèm sơn gel Hàn Quốc, ủ dưỡng parafin ấm và trà hoa.",
          badge: "Tiết kiệm 15%",
        },
      ],
    },
    ritual: {
      eyebrow: "THE demo RITUAL",
      title: "Ba Nhịp Chậm Cho Đôi Tay Hoàn Mỹ",
      subtitle:
        "Không vội vã, không tiếng ồn — mỗi buổi hẹn là một khoảng lặng tái tạo năng lượng.",
      steps: [
        {
          number: "01",
          subtitle: "Tư Vấn & Tiệt Trùng",
          title: "Đo Tỉ Lệ Form Móng & Chọn Sắc Độ",
          description:
            "Kỹ thuật viên phân tích độ khỏe nền móng, tông da và phong cách cá nhân để gợi ý dáng móng cùng bảng màu tôn tay nhất.",
          detail:
            "Bộ kềm & đầu mài riêng biệt được tiệt trùng tia UV + Autoclave mở niêm phong trước mặt khách.",
        },
        {
          number: "02",
          subtitle: "Kỹ Thuật Tinh Xảo",
          title: "Sơn Gel Mỏng Mịn & Đèn LED Không Sạm Da",
          description:
            "Từng lớp base, màu và top coat được tán mỏng đều sát chân móng với độ bóng gương kéo dài hơn 25 ngày.",
          detail:
            "100% dòng sơn 9-Free không hóa chất độc hại, an toàn cho mẹ bầu và móng nhạy cảm.",
        },
        {
          number: "03",
          subtitle: "Hoàn Thiện & Dưỡng Sâu",
          title: "Khóa Ẩm Tinh Dầu Hoa Trà & Massage Thư Giãn",
          description:
            "Kết thúc liệu trình bằng serum dưỡng viền móng hữu cơ, kem tay hương gỗ đàn hương và khăn nóng tinh dầu.",
          detail: "Bảo hành bong tróc miễn phí trong 7 ngày đầu tiên.",
        },
      ],
    },
    gallery: {
      eyebrow: "LOOKBOOK 2026",
      title: "Những Thiết Kế Được Yêu Thích Nhất",
      subtitle:
        "Chạm vào mẫu bạn thích để ghi chú nhanh vào lịch hẹn — kỹ thuật viên sẽ chuẩn bị sẵn bảng màu trước khi bạn đến.",
      bookLook: "Đặt mẫu tương tự",
      items: [
        {
          id: "glazed-pearl",
          title: "Glazed Cashmere Pearl",
          styleTag: "Tráng gương ngọc trai",
          serviceHint:
            "Gói Nail Art Thiết Kế (Ombre / Tráng Gương / Vẽ French)",
          finish: "Sơn thạch sữa + bột chrome ngọc trai mịn",
          palette: ["#F7EFE8", "#E6D3C3", "#C69C6D"],
          motif: "pearl-glazed",
        },
        {
          id: "micro-french",
          title: "Parisian Micro-French",
          styleTag: "Tối giản thanh lịch",
          serviceHint: "Sơn Gel Trơn / Sơn Thạch Hàn Quốc",
          finish: "Nền hồng đào trong suốt + viền đầu móng siêu mảnh",
          palette: ["#F9ECE8", "#E5C6BE", "#FFFFFF"],
          motif: "micro-french",
        },
        {
          id: "silk-cat-eye",
          title: "Champagne Silk Cat-Eye",
          styleTag: "Mắt mèo ánh lụa",
          serviceHint: "Sơn Gel Trơn / Sơn Thạch Hàn Quốc",
          finish: "Hiệu ứng nam châm lụa chuyển sáng 360°",
          palette: ["#EFE3D5", "#D1AF88", "#8B6A49"],
          motif: "cat-eye",
        },
        {
          id: "champagne-ombre",
          title: "Warm Sand Ombré",
          styleTag: "Loang màu tự nhiên",
          serviceHint: "Úp Móng Gel-X Cao Cấp",
          finish: "Chuyển sắc kem be mượt mà trên form Almond dài",
          palette: ["#F5ECE1", "#DFC6B2", "#B98E6C"],
          motif: "champagne-ombre",
        },
        {
          id: "rose-quartz",
          title: "Rose Quartz Marble",
          styleTag: "Vân đá thạch anh",
          serviceHint:
            "Gói Nail Art Thiết Kế (Ombre / Tráng Gương / Vẽ French)",
          finish: "Loang vân đá hồng đất điểm lá vàng 24K",
          palette: ["#F4E4E0", "#D5A79D", "#C69C6D"],
          motif: "rose-marble",
        },
        {
          id: "atelier-gold",
          title: "Atelier Botanical Foil",
          styleTag: "Nghệ thuật nhũ vàng",
          serviceHint: "Nailbox Thiết Kế Thủ Công Theo Size Tay",
          finish: "Nền sữa gạo ẩn hoa khô & đường chỉ vàng champagne",
          palette: ["#F6F1E7", "#D8C4A8", "#B68D58"],
          motif: "botanical-gold",
        },
      ],
    },
    booking: {
      eyebrow: "ĐẶT LỊCH TRỰC TUYẾN",
      title: "Giữ Chỗ Riêng Cho Bạn",
      subtitle:
        "Điền thông tin bên dưới trong 30 giây. Lịch hẹn sẽ được ghi nhận ngay và gửi xác nhận tới chủ tiệm qua hệ thống tự động.",
      hoursLabel: "Giờ mở cửa hàng ngày",
      addressLabel: "Địa chỉ Atelier",
      promiseTitle: "Cam kết khi đặt lịch trước",
      promises: [
        "Không phải chờ đợi — ghế & kỹ thuật viên chuẩn bị đúng giờ",
        "Miễn phí dời lịch trước 2 tiếng qua Zalo hoặc Hotline",
        "Giảm 10% cho khách đặt lịch online lần đầu",
      ],
      fields: {
        name: "Họ và tên *",
        phone: "Số điện thoại (10 số) *",
        service: "Chọn dịch vụ *",
        servicePlaceholder: "Chọn liệu trình mong muốn",
        date: "Ngày hẹn *",
        time: "Giờ hẹn *",
        timePlaceholder: "Chọn khung giờ (09:00 – 20:30)",
        guests: "Số lượng khách",
        notes: "Ghi chú thêm (tuỳ chọn)",
        notesPlaceholder:
          "Ví dụ: cần tháo sơn gel cũ, thích mẫu Glazed Pearl, đi cùng bạn...",
      },
      guestOptions: [
        { value: "1", label: "1 khách (Đi một mình)" },
        { value: "2", label: "2 khách (Đi cùng bạn / người thân)" },
        { value: "3", label: "3 khách trở lên (Nhóm)" },
      ],
      submitIdle: "Xác nhận đặt lịch hẹn",
      submitLoading: "Đang gửi lịch hẹn...",
      successTitle: "Đặt lịch thành công!",
      successDesc:
        "Cảm ơn bạn đã chọn LUMIÈRE. Chủ tiệm đã nhận thông báo và sẽ giữ đúng khung giờ cho bạn.",
      successNewBooking: "Đặt thêm lịch hẹn khác",
      errorTitle: "Chưa thể kết nối máy chủ",
      errorGeneric:
        "Kết nối mạng gặp gián đoạn. Thông tin lịch hẹn của bạn đã được lưu tạm an toàn trên trình duyệt để gửi lại.",
      errorNoConfig:
        "Chưa cấu hình NEXT_PUBLIC_GAS_URL trong file .env.local. Vui lòng xem hướng dẫn trong README.md để kết nối Google Apps Script.",
      iframeNotice: "Đã gửi lịch hẹn qua chế độ dự phòng an toàn (iframe).",
      retryBannerTitle: "Bạn có lịch hẹn chưa gửi được do mất mạng",
      retryBannerDesc:
        "Nhấn gửi lại ngay khi có kết nối để không phải nhập lại thông tin.",
      retryButton: "Gửi lại ngay",
      dismissButton: "Bỏ qua",
      antiSpam: {
        tooFast:
          "Bạn thao tác quá nhanh. Vui lòng kiểm tra lại thông tin và thử gửi lại sau 3 giây.",
        cooldownActive:
          "Bạn vừa đặt lịch thành công. Vui lòng chờ {s}s trước khi gửi lịch hẹn tiếp theo.",
        blockedTitle: "Yêu cầu tạm thời bị giới hạn",
      },
      validation: {
        nameRequired: "Vui lòng nhập họ và tên (tối thiểu 2 ký tự).",
        phoneInvalid:
          "Số điện thoại Việt Nam phải gồm 10 chữ số (bắt đầu bằng 03, 05, 07, 08 hoặc 09).",
        serviceRequired: "Vui lòng chọn dịch vụ bạn muốn đặt.",
        dateInvalid: "Ngày hẹn phải từ hôm nay trở đi.",
        timeInvalid:
          "Vui lòng chọn khung giờ trong giờ mở cửa (09:00 – 20:30).",
      },
    },
    footer: {
      tagline:
        "Không gian chăm sóc móng nghệ thuật phong cách Quiet Luxury — nơi vẻ đẹp tinh giản gặp gỡ sự thư thái trọn vẹn.",
      hoursTitle: "Giờ mở cửa",
      hoursEveryday: "Thứ 2 – Chủ Nhật: 09:00 – 21:00",
      contactTitle: "Liên hệ",
      navigationTitle: "Khám phá",
      copyright: "© 2026 demo Nail Atelier. Mọi quyền được bảo lưu.",
    },
    floating: {
      zaloLabel: "Nhắn Zalo",
      callLabel: "Gọi ngay",
      bookLabel: "Đặt lịch",
    },
  },
  en: {
    meta: {
      title: "demo Nail Atelier — Quiet Luxury Nail Care & Booking",
      description:
        "A serene Quiet Luxury nail studio in Ho Chi Minh City. Japanese & Korean organic gel, Gel-X extensions, editorial nail art & custom Nailbox. Book online in 30 seconds.",
    },
    nav: {
      services: "Services & Menu",
      studio: "3D Try-On",
      ritual: "The Ritual",
      gallery: "Lookbook",
      booking: "Booking",
      bookNow: "Reserve Chair",
      openMenu: "Open menu",
      closeMenu: "Close menu",
    },
    studio: {
      eyebrow: "3D / 4D NAIL STUDIO · 360° VIEW",
      title: "Preview Shapes & Shades Live",
      subtitle:
        "Drag to rotate the 3D hand 360°, customize nail silhouettes, finishes, skin tones, and studio lighting — then send your exact custom set straight to our booking form.",
      dragHint: "Drag to rotate 360°",
      shapeLabel: "1. Nail Silhouette",
      colorLabel: "2. Polish Shade",
      finishLabel: "3. Finish & Effect",
      frenchTipLabel: "Add sheer white Micro-French tip",
      skinLabel: "4. Model Skin Tone",
      bookDesignCta: "Reserve This Custom Set",
      shapes: {
        almond: "Almond",
        coffin: "Coffin",
        square: "Square",
        stiletto: "Stiletto",
        short_round: "Short Round",
      },
      finishes: {
        glossy_gel: "Glossy Gel",
        syrup_jelly: "Syrup Jelly",
        glazed_pearl: "Glazed Pearl",
        velvet_cat_eye: "Velvet Cat-Eye",
      },
      angles: {
        front: "Front",
        side: "Side",
        closeup: "Close-up",
        top: "Top",
      },
      lights: {
        daylight: "Daylight",
        studio: "Studio",
        evening: "Evening",
      },
    },
    hero: {
      eyebrow: "QUIET LUXURY NAIL STUDIO · SAIGON",
      headlineLine1: "Refined Artistry",
      headlineLine2: "Crafted For",
      headlineAccent: "Every Fingertip",
      subtitle:
        "A calm sanctuary for artisanal nail care featuring Japanese & Korean 9-Free gels, Russian cuticle precision, and bespoke editorial nail designs.",
      ctaPrimary: "Reserve Your Chair",
      ctaSecondary: "Explore Service Menu",
      scrollHint: "Scroll to explore",
      trustItems: [
        { value: "4.9 ★", label: "520+ Google Reviews" },
        { value: "100%", label: "Authentic JP & KR Gels" },
        { value: "1:1", label: "Hospital-Grade Sterilization" },
      ],
      featuredNoteTitle: "Online Booking Privilege",
      featuredNoteDesc:
        "Enjoy 10% off your first online visit & complimentary gentle gel soak-off.",
    },
    services: {
      eyebrow: "CURATED SERVICE MENU",
      title: "Transparent Craft & Pricing",
      subtitle:
        "Every treatment includes personalized shape consultation, freshly sealed sterilized tools, and camellia cuticle oil finish.",
      bookThis: "Select this service",
      priceNote:
        "* Prices include basic cuticle care & hydration. Custom art quotes are confirmed prior to service.",
      categories: {
        care_gel: "Care & Gel Polish",
        extension: "Gel-X & Extensions",
        art_nailbox: "Nail Art & Nailbox",
        spa_combo: "Spa Ritual Combos",
      },
      items: [
        {
          id: "russian-manicure",
          category: "care_gel",
          name: "Signature Russian Manicure",
          price: "120.000đ",
          duration: "40 mins",
          description:
            "Precision e-file cuticle refinement, balanced nail shaping, and nourishing botanical oil.",
        },
        {
          id: "signature-gel",
          category: "care_gel",
          name: "Japanese / Korean Gel Manicure",
          price: "160.000đ",
          duration: "50 mins",
          description:
            "250+ curated cashmere nudes, syrup jellies, and silk cat-eye hues lasting 3–4 weeks.",
          badge: "Most Loved",
        },
        {
          id: "biab-builder",
          category: "care_gel",
          name: "BIAB Structured Overlay",
          price: "220.000đ",
          duration: "60 mins",
          description:
            "Strengthens natural nails with an architectural apex in flexible builder gel.",
        },
        {
          id: "gel-x-extension",
          category: "extension",
          name: "Apres-Style Soft Gel-X Extensions",
          price: "290.000đ",
          duration: "75 mins",
          description:
            "Featherlight full-cover soft gel extensions with seamless, natural-feeling fit.",
          badge: "Best Seller",
        },
        {
          id: "polygel-extension",
          category: "extension",
          name: "Polygel / Sculpted Acrylic Extensions",
          price: "380.000đ",
          duration: "90 mins",
          description:
            "Custom Almond, Coffin, or Stiletto silhouettes built for durability and intricate art.",
        },
        {
          id: "signature-nail-art",
          category: "art_nailbox",
          name: "Editorial Nail Art Set (Chrome / Ombré / French)",
          price: "280.000đ",
          duration: "80 mins",
          description:
            "Bespoke minimalist artistry: glazed pearl chrome, micro-French, shell inlay, or fine brushwork.",
          badge: "Signature",
        },
        {
          id: "custom-nailbox",
          category: "art_nailbox",
          name: "Bespoke Hand-Painted Nailbox",
          price: "260.000đ",
          duration: "15 mins sizing",
          description:
            "Salon-grade reusable press-on set painted to your exact nail dimensions with full prep kit.",
        },
        {
          id: "botanical-pedicure",
          category: "spa_combo",
          name: "Botanical Heel Renewal Spa Pedicure",
          price: "240.000đ",
          duration: "65 mins",
          description:
            "Chamomile mineral soak, gentle exfoliation, heel smoothing, and restorative leg massage.",
        },
        {
          id: "lumiere-full-ritual",
          category: "spa_combo",
          name: "demo Full Ritual (Mani + Pedi + Gel)",
          price: "490.000đ",
          duration: "110 mins",
          description:
            "Complete hand & foot sanctuary with Korean gel color, warm paraffin wrap, and floral tea.",
          badge: "Save 15%",
        },
      ],
    },
    ritual: {
      eyebrow: "THE demo RITUAL",
      title: "Three Unhurried Moments of Care",
      subtitle:
        "No rush, no noise — every appointment is designed as a quiet sensory pause.",
      steps: [
        {
          number: "01",
          subtitle: "Consult & Sterilize",
          title: "Tailored Shape & Skin-Tone Pairing",
          description:
            "Your artist evaluates nail health, undertone, and lifestyle to recommend the most flattering silhouette and palette.",
          detail:
            "Individually sealed UV + Autoclave sterilized instrument pouch opened right before your eyes.",
        },
        {
          number: "02",
          subtitle: "Artisanal Execution",
          title: "Ultra-Thin Gel & Low-Heat LED Curing",
          description:
            "Precision cuticle-flush layers deliver a mirror-like gloss that remains chip-free for over 25 days.",
          detail:
            "100% 9-Free non-toxic formulations, gentle for expecting mothers and sensitive nails.",
        },
        {
          number: "03",
          subtitle: "Restore & Seal",
          title: "Camellia Oil Ritual & Warm Towel Finish",
          description:
            "Each session concludes with organic cuticle serum, sandalwood hand cream, and a soothing warm towel.",
          detail: "Complimentary 7-day chip-free craftsmanship guarantee.",
        },
      ],
    },
    gallery: {
      eyebrow: "LOOKBOOK 2026",
      title: "Signature Sets From Our Atelier",
      subtitle:
        "Tap any look to pre-fill your booking notes so your nail artist can prepare the exact shades before you arrive.",
      bookLook: "Book a similar look",
      items: [
        {
          id: "glazed-pearl",
          title: "Glazed Cashmere Pearl",
          styleTag: "Pearl Chrome",
          serviceHint: "Editorial Nail Art Set (Chrome / Ombré / French)",
          finish: "Milky syrup base + ultra-fine glazed pearl powder",
          palette: ["#F7EFE8", "#E6D3C3", "#C69C6D"],
          motif: "pearl-glazed",
        },
        {
          id: "micro-french",
          title: "Parisian Micro-French",
          styleTag: "Quiet Minimal",
          serviceHint: "Japanese / Korean Gel Manicure",
          finish: "Sheer blush base with razor-thin porcelain tips",
          palette: ["#F9ECE8", "#E5C6BE", "#FFFFFF"],
          motif: "micro-french",
        },
        {
          id: "silk-cat-eye",
          title: "Champagne Silk Cat-Eye",
          styleTag: "Velvet Magnetic",
          serviceHint: "Japanese / Korean Gel Manicure",
          finish: "360° luminous champagne magnetic silk glow",
          palette: ["#EFE3D5", "#D1AF88", "#8B6A49"],
          motif: "cat-eye",
        },
        {
          id: "champagne-ombre",
          title: "Warm Sand Ombré",
          styleTag: "Soft Gradient",
          serviceHint: "Apres-Style Soft Gel-X Extensions",
          finish: "Airbrushed cream-to-cashmere fade on slender Almond",
          palette: ["#F5ECE1", "#DFC6B2", "#B98E6C"],
          motif: "champagne-ombre",
        },
        {
          id: "rose-quartz",
          title: "Rose Quartz Marble",
          styleTag: "Stone Texture",
          serviceHint: "Editorial Nail Art Set (Chrome / Ombré / French)",
          finish: "Translucent rose clay veins kissed with 24K gold leaf",
          palette: ["#F4E4E0", "#D5A79D", "#C69C6D"],
          motif: "rose-marble",
        },
        {
          id: "atelier-gold",
          title: "Atelier Botanical Foil",
          styleTag: "Bespoke Foil",
          serviceHint: "Bespoke Hand-Painted Nailbox",
          finish:
            "Rice-milk gel encapsulating delicate dried blooms & gold linework",
          palette: ["#F6F1E7", "#D8C4A8", "#B68D58"],
          motif: "botanical-gold",
        },
      ],
    },
    booking: {
      eyebrow: "ONLINE RESERVATION",
      title: "Reserve Your Quiet Moment",
      subtitle:
        "Complete your request in 30 seconds. Your appointment is logged instantly and sent directly to our studio desk.",
      hoursLabel: "Daily Opening Hours",
      addressLabel: "Atelier Location",
      promiseTitle: "Our Reservation Promise",
      promises: [
        "Zero wait time — your chair & artist are ready on arrival",
        "Free rescheduling up to 2 hours prior via Zalo or Hotline",
        "10% welcome privilege for first-time online bookings",
      ],
      fields: {
        name: "Full Name *",
        phone: "Phone Number (10 digits VN) *",
        service: "Preferred Service *",
        servicePlaceholder: "Select your treatment",
        date: "Preferred Date *",
        time: "Preferred Time *",
        timePlaceholder: "Select time (09:00 – 20:30)",
        guests: "Number of Guests",
        notes: "Special Notes (optional)",
        notesPlaceholder:
          "E.g., need gel removal, inspired by Glazed Pearl, coming with a friend...",
      },
      guestOptions: [
        { value: "1", label: "1 Guest (Solo visit)" },
        { value: "2", label: "2 Guests (With a friend)" },
        { value: "3", label: "3+ Guests (Group)" },
      ],
      submitIdle: "Confirm Reservation",
      submitLoading: "Sending your booking...",
      successTitle: "Reservation Confirmed!",
      successDesc:
        "Thank you for choosing LUMIÈRE. Our studio desk has been notified and your time slot is reserved.",
      successNewBooking: "Make another booking",
      errorTitle: "Connection Interrupted",
      errorGeneric:
        "We could not reach the booking server right now. Your details are safely saved in your browser so you can retry with one click.",
      errorNoConfig:
        "NEXT_PUBLIC_GAS_URL is not configured in .env.local yet. Please follow README.md to connect your Google Apps Script Web App.",
      iframeNotice:
        "Your booking was delivered via safe fallback mode (iframe).",
      retryBannerTitle: "You have an unsent booking saved offline",
      retryBannerDesc:
        "Tap retry once your connection is back — no need to re-type.",
      retryButton: "Retry now",
      dismissButton: "Dismiss",
      antiSpam: {
        tooFast:
          "Submitted too quickly. Please review your details and try again in a few seconds.",
        cooldownActive:
          "You just booked an appointment. Please wait {s}s before sending another request.",
        blockedTitle: "Request Temporarily Limited",
      },
      validation: {
        nameRequired: "Please enter your full name (at least 2 characters).",
        phoneInvalid:
          "Please enter a valid 10-digit Vietnamese phone number (starts with 03, 05, 07, 08, or 09).",
        serviceRequired: "Please select a service.",
        dateInvalid: "Booking date must be today or later.",
        timeInvalid:
          "Please select a time within opening hours (09:00 – 20:30).",
      },
    },
    footer: {
      tagline:
        "A Quiet Luxury nail care atelier where refined editorial aesthetics meet unhurried relaxation.",
      hoursTitle: "Opening Hours",
      hoursEveryday: "Mon – Sun: 09:00 – 21:00",
      contactTitle: "Contact",
      navigationTitle: "Explore",
      copyright: "© 2026 demo Nail Atelier. All rights reserved.",
    },
    floating: {
      zaloLabel: "Chat Zalo",
      callLabel: "Call now",
      bookLabel: "Book now",
    },
  },
};
