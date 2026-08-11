import { cybersoftApi } from "@/lib/cybersoftApi";

export interface Showtime {
  maLichChieu?: number | string;
  maPhim?: number | string;
  maRap: number | string;
  tenRap?: string;
  ngayChieuGioChieu: string;
  giaVe: number;
  thoiLuong?: number;
}

export interface ShowtimeFormValues {
  movieId: number;
  cinemaSystemId: string;
  cinemaId: string;
  roomId: number;
  date: string;
  time: string;
  price: number;
}

export async function fetchShowtimesByMovie(
  movieId: number,
): Promise<Showtime[]> {
  const res = await cybersoftApi.get("QuanLyRap/LayThongTinLichChieuPhim", {
    params: {
      MaPhim: movieId,
    },
  });

  console.log("SHOWTIMES API:", res.data);

  return Array.isArray(res.data.content) ? res.data.content : [];
}

export async function fetchCinemaSystems() {
  const res = await cybersoftApi.get("QuanLyRap/LayThongTinHeThongRap");

  return res.data.content || [];
}

export async function fetchCinemaGroups(cinemaSystemId: string) {
  const res = await cybersoftApi.get("QuanLyRap/LayThongTinCumRapTheoHeThong", {
    params: {
      maHeThongRap: cinemaSystemId,
    },
  });

  return res.data.content || [];
}

export async function createShowtime(values: ShowtimeFormValues) {
  const [year, month, day] = values.date.split("-");

  const ngayChieuGioChieu = `${day}/${month}/${year} ${values.time}:00`;
  console.log("roomId:", values.roomId);
  console.log("typeof roomId:", typeof values.roomId);

  const data = {
    maPhim: Number(values.movieId),
    ngayChieuGioChieu,
    maRap: Number(values.roomId),
    giaVe: Number(values.price),
  };

  console.log("DATA:", data);
  console.log("typeof maRap:", typeof data.maRap);

  const res = await cybersoftApi.post("QuanLyDatVe/TaoLichChieu", data);

  return res.data;
}
