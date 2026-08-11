import { cybersoftApi, CYBERSOFT_MA_NHOM } from "@/lib/cybersoftApi";
import { mapCyberSoftMovie } from "./movieApiService";
import type { Movie } from "@/types";

export type MovieFormValues = {
  name: string;
  englishName: string;
  trailerUrl: string;
  description: string;
  genres: string;
  durationMinutes: number;
  releaseDate: string;
  ageRating: "P" | "K" | "T13" | "T16" | "T18";
  isShowing: boolean;
  isUpcoming: boolean;
  isHot: boolean;
  poster?: File | null;
};

interface CyberSoftMovie {
  maPhim: number;
  tenPhim: string;
  biDanh: string;
  trailer: string;
  hinhAnh: string;
  moTa: string;
  ngayKhoiChieu: string;
  danhGia: number;
  hot: boolean;
  dangChieu: boolean;
  sapChieu: boolean;
}

// ====== DANH SÁCH PHIM ======
export async function fetchMovies(): Promise<Movie[]> {
  const res = await cybersoftApi.get<{ content: CyberSoftMovie[] }>(
    "QuanLyPhim/LayDanhSachPhim",
    {
      params: { maNhom: CYBERSOFT_MA_NHOM },
    },
  );

  return res.data.content.map(mapCyberSoftMovie);
}

// ====== CHI TIẾT ======
export async function fetchMovieById(id: number): Promise<Movie> {
  const res = await cybersoftApi.get<{ content: CyberSoftMovie }>(
    "QuanLyPhim/LayThongTinPhim",
    {
      params: { MaPhim: id },
    },
  );

  return mapCyberSoftMovie(res.data.content);
}

//them flim
export async function createMovie(values: MovieFormValues) {
  const formData = new FormData();

  formData.append("tenPhim", values.name);

  formData.append(
    "biDanh",
    values.englishName
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, "-"),
  );

  formData.append("trailer", values.trailerUrl);
  formData.append("moTa", values.description);

  // CyberSoft thường yêu cầu format dd/MM/yyyy
  const [year, month, day] = values.releaseDate.split("-");
  formData.append("ngayKhoiChieu", `${day}/${month}/${year}`);

  formData.append("danhGia", "8");
  formData.append("maNhom", CYBERSOFT_MA_NHOM);

  formData.append("hot", values.isHot ? "true" : "false");
  formData.append("dangChieu", values.isShowing ? "true" : "false");
  formData.append("sapChieu", values.isUpcoming ? "true" : "false");

  if (values.poster instanceof File) {
    formData.append("hinhAnh", values.poster);
  }

  console.log("===== FORM DATA =====");

  for (const [key, value] of formData.entries()) {
    console.log(key, value);
  }

  const res = await cybersoftApi.post(
    "QuanLyPhim/ThemPhimUploadHinh",
    formData,
  );

  return res.data;
}
//update phim
export async function updateMovie(id: number, values: MovieFormValues) {
  const formData = new FormData();

  formData.append("maPhim", String(id));

  formData.append("tenPhim", values.name);

  formData.append(
    "biDanh",
    values.englishName
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, "-"),
  );

  formData.append("trailer", values.trailerUrl);

  formData.append("moTa", values.description);

  // yyyy-MM-dd -> dd/MM/yyyy
  const [year, month, day] = values.releaseDate.split("-");

  formData.append("ngayKhoiChieu", `${day}/${month}/${year}`);

  formData.append("danhGia", "8");

  formData.append("maNhom", CYBERSOFT_MA_NHOM);

  formData.append("hot", values.isHot ? "true" : "false");

  formData.append("dangChieu", values.isShowing ? "true" : "false");

  formData.append("sapChieu", values.isUpcoming ? "true" : "false");

  if (values.poster instanceof File) {
    formData.append("hinhAnh", values.poster);
  }

  console.log("===== UPDATE MOVIE =====");

  for (const [key, value] of formData.entries()) {
    console.log(key, value);
  }

  const res = await cybersoftApi.post("QuanLyPhim/CapNhatPhimUpload", formData);

  return res.data;
}
export async function deleteMovie(id: number) {
  const res = await cybersoftApi.delete(
    "QuanLyPhim/XoaPhim",
    {
      params: {
        MaPhim: id,
      },
    }
  );

  return res.data;
}