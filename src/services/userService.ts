import { cybersoftApi, CYBERSOFT_MA_NHOM } from "@/lib/cybersoftApi";

export interface UserFormValues {
  fullName: string;
  username: string;
  email: string;
  phone: string;
  role: "CUSTOMER" | "ADMIN";
}

export interface CyberSoftUser {
  taiKhoan: string;
  hoTen: string;
  email: string;
  soDt: string;
  matKhau: string | null;
  maLoaiNguoiDung: string;
  maNhom: string;
}

export interface AdminUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: "CUSTOMER" | "ADMIN";
  maNhom: string;
}

function mapUser(user: CyberSoftUser): AdminUser {
  return {
    id: user.taiKhoan,
    username: user.taiKhoan,
    fullName: user.hoTen,
    email: user.email,
    phone: user.soDt ?? "",
    password: user.matKhau ?? "",
    role: user.maLoaiNguoiDung === "QuanTri" ? "ADMIN" : "CUSTOMER",
     maNhom: user.maNhom,
  };
}

// ===============================
// LẤY DANH SÁCH USER
// ===============================

export async function fetchUsers({
  keyword = "",
  page = 1,
  pageSize = 8,
}: {
  keyword?: string;
  page?: number;
  pageSize?: number;
}) {
  const [resGP00, resGP01] = await Promise.all([
    cybersoftApi.get("QuanLyNguoiDung/LayDanhSachNguoiDung", {
      params: {
        MaNhom: "GP00",
      },
    }),

    cybersoftApi.get("QuanLyNguoiDung/LayDanhSachNguoiDung", {
      params: {
        MaNhom: "GP01",
      },
    }),
  ]);

  const usersGP00: CyberSoftUser[] = resGP00.data.content ?? [];

  const usersGP01: CyberSoftUser[] = resGP01.data.content ?? [];

  const users = [...usersGP00, ...usersGP01];

  let mappedUsers = users.map(mapUser);

  // Không cho trùng tài khoản
  mappedUsers = mappedUsers.filter(
    (user, index, self) =>
      index === self.findIndex((item) => item.username === user.username),
  );

  // Search
  if (keyword.trim()) {
    const key = keyword.trim().toLowerCase();

    mappedUsers = mappedUsers.filter(
      (user) =>
        user.fullName.toLowerCase().includes(key) ||
        user.username.toLowerCase().includes(key) ||
        user.email.toLowerCase().includes(key),
    );
  }

  const total = mappedUsers.length;

  const start = (page - 1) * pageSize;
  const end = start + pageSize;

  return {
    data: mappedUsers.slice(start, end),

    meta: {
      total,
      page,
      pageSize,
    },
  };
}

// ===============================
// LẤY USER THEO TÀI KHOẢN
// ===============================

export async function fetchUserById(username: string) {
  // Tìm trong cả GP00 và GP01
  const [resGP00, resGP01] = await Promise.all([
    cybersoftApi.get("QuanLyNguoiDung/TimKiemNguoiDung", {
      params: {
        MaNhom: "GP00",
        tuKhoa: username,
      },
    }),

    cybersoftApi.get("QuanLyNguoiDung/TimKiemNguoiDung", {
      params: {
        MaNhom: "GP01",
        tuKhoa: username,
      },
    }),
  ]);

  const usersGP00: CyberSoftUser[] = resGP00.data.content ?? [];

  const usersGP01: CyberSoftUser[] = resGP01.data.content ?? [];

  const user = [...usersGP00, ...usersGP01].find(
    (item) => item.taiKhoan === username,
  );

  if (!user) {
    throw new Error("Không tìm thấy người dùng");
  }

  return mapUser(user);
}

// ===============================
// TẠO USER
// ===============================

export async function createUser(values: UserFormValues) {
  const data = {
    taiKhoan: values.username,
    matKhau: "123456",
    email: values.email,
    soDt: values.phone,

    // User được tạo từ Admin
    maNhom: CYBERSOFT_MA_NHOM,

    // ADMIN hoặc CUSTOMER
    maLoaiNguoiDung: values.role === "ADMIN" ? "QuanTri" : "KhachHang",

    hoTen: values.fullName,
  };

  const res = await cybersoftApi.post("QuanLyNguoiDung/ThemNguoiDung", data);

  return res.data;
}

// ===============================
// UPDATE USER
// ===============================

export async function updateUser(username: string, values: UserFormValues) {
  const data = {
    taiKhoan: username,
    email: values.email,
    soDt: values.phone,

    maNhom: "GP01",

    maLoaiNguoiDung: values.role === "ADMIN" ? "QuanTri" : "KhachHang",

    hoTen: values.fullName,
  };

  const res = await cybersoftApi.put(
    "QuanLyNguoiDung/CapNhatThongTinNguoiDung",
    data,
  );

  return res.data;
}

// ===============================
// XÓA USER
// ===============================

export async function deleteUser(username: string) {
  const res = await cybersoftApi.delete("QuanLyNguoiDung/XoaNguoiDung", {
    params: {
      TaiKhoan: username,
    },
  });

  return res.data;
}

export async function fetchCinemaSystems() {
  const res = await cybersoftApi.get(
    "QuanLyRap/LayThongTinHeThongRap"
  );

  return res.data.content;
}

export async function fetchCinemaClusters(
  maHeThongRap: string
) {
  const res = await cybersoftApi.get(
    "QuanLyRap/LayThongTinCumRapTheoHeThong",
    {
      params: {
        maHeThongRap,
      },
    }
  );

  return res.data.content;
}
export async function fetchShowtimesByMovie(movieId: number) {
  const res = await cybersoftApi.get(
    "QuanLyRap/LayThongTinLichChieuPhim",
    {
      params: {
        MaPhim: movieId,
      },
    }
  );

  return res.data.content;
}