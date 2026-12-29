const API_URL = 'https://jsonplaceholder.typicode.com/posts';

export async function fetchCourses({ signal } = {}) {
  const response = await fetch(API_URL, { signal });

  if (!response.ok) {
    throw new Error(`Máy chủ trả về mã lỗi HTTP ${response.status}`);
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    throw new Error('Dữ liệu API trả về không đúng định dạng mảng.');
  }

  // Chuẩn hóa danh sách JSON thành { id, title, desc } theo gợi ý PC1 (Bài_2-0033)
  return data
    .filter((item) => item && item.id != null && typeof item.title === 'string')
    .slice(0, 20)
    .map((item) => ({
      id: item.id,
      title: item.title,
      desc: typeof item.body === 'string' ? item.body : '',
    }));
}
