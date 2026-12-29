# TH02 — Danh sách học liệu từ REST API

Lấy dữ liệu thật từ JSONPlaceholder bằng fetch/async-await, có trạng thái loading, error, tìm kiếm và thử lại.

## Cấu trúc thư mục
```text
th02-course-api/
├── index.js
├── app.json
├── package.json
├── .gitignore
├── App.js
├── README.md
└── src/
    ├── api/
    │   └── coursesApi.js
    └── components/
        └── CourseCard.js
```

## Giải thích từng file & chức năng code
| Tệp | Vai trò | Hàm & chức năng chính |
| --- | --- | --- |
| `index.js` | Điểm khởi chạy gốc | Gọi registerRootComponent(App) để Expo nạp ứng dụng. |
| `App.js` | Điều phối trang, trạng thái tải & tìm kiếm | Giữ state data, loading, error, searchQuery và abortControllerRef. Dùng AbortController hủy yêu cầu cũ khi tải lại/rời màn hình, khóa nút disabled={loading} và lọc danh sách bằng filter() không phân biệt hoa thường. |
| `src/api/coursesApi.js` | Tầng gọi REST API độc lập | Hàm async fetchCourses({ signal }) gọi fetch() tới JSONPlaceholder, kiểm tra response.ok, parse response.json(), kiểm tra Array.isArray(data) và chuẩn hóa 20 mục đầu thành { id, title, desc }. |
| `src/components/CourseCard.js` | Component tái sử dụng | Nhận prop course ({ id, title, desc }) để hiển thị mã bài (#id), tiêu đề và đoạn mô tả ngắn (tối đa 3 dòng). |

## Luồng xử lý trang & state
1. Khi mở ứng dụng → useEffect gọi loadData() → tạo AbortController mới, bật loading = true, xóa error cũ.
2. Trong lúc chờ API → hiển thị ActivityIndicator và khóa nút "Tải lại" (disabled={loading}) để tránh gửi yêu cầu trùng lặp.
3. Nếu người dùng gọi tải lại hoặc thoát màn hình khi yêu cầu trước chưa xong → abortControllerRef.current.abort() hủy yêu cầu cũ (bỏ qua AbortError để không báo lỗi giả).
4. Nếu gọi API thành công → fetchCourses() kiểm tra response.ok và Array.isArray(data) → chuẩn hóa { id, title, desc } → setData(items) → render FlatList bằng CourseCard.
5. Khi gõ vào ô tìm kiếm → state searchQuery cập nhật → lọc filteredCourses bằng filter() không phân biệt hoa thường; nếu rỗng hiện "Không có kết quả".
6. Nếu mất mạng hoặc lỗi HTTP → catch bắt lỗi, setError(...) → hiển thị khung lỗi kèm nút "Thử lại" (khóa khi loading). Khối finally luôn tắt loading nếu đó vẫn là yêu cầu hiện tại.

## Sơ đồ luồng & trả lời định hướng PC1 (Bài_2-0033 · Bài_2-0018 · Bài_2-0001 · Bài_3-0034)
```text
[Mở app / Nhấn "Tải lại"]
   ──► Nếu có request cũ chưa xong: abortControllerRef.current.abort()
   ──► Tạo AbortController mới ──► setLoading(true), setError('')
   ──► Khóa nút "Tải lại" (disabled={loading}) + hiện ActivityIndicator
   ──► fetchCourses({ signal })
         ├── Lỗi mạng / !response.ok / !Array.isArray(data) ──► setError(...) ──► Hiện lỗi + nút "Thử lại"
         └── Thành công ──► Chuẩn hóa { id, title, desc } ──► setData(items) ──► Lọc theo searchQuery ──► FlatList(CourseCard)
```
1. **Chống bấm "Tải lại" liên tục & hủy request cũ:** khóa nút bằng `disabled={loading}` trên `Pressable` và kết hợp `AbortController` trong `useRef` (`abortControllerRef.current.abort()`) để hủy yêu cầu cũ khi tải lại hoặc rời màn hình (bỏ qua `AbortError`).
2. **Xử lý khi JSON không phải mảng:** trong `src/api/coursesApi.js`, ngay sau `if (!response.ok)` sẽ parse JSON rồi kiểm tra `if (!Array.isArray(data)) throw new Error(...)` để tránh lỗi `.map/.filter` sập app.
3. **Truyền dữ liệu giữa các tệp cho gọn:** `coursesApi.js` chỉ lo gọi API và chuẩn hóa `{ id, title, desc }`; `App.js` giữ 4 state `data, loading, error, searchQuery` và logic lọc; `CourseCard.js` chỉ nhận prop `course` để hiển thị.

### Hàm trọng tâm khóa nút tải lại (bước thực hành PC1)
```js
const handleReload = async () => {
  if (loading) return; // Chặn gọi trùng nếu nút vẫn đang xử lý
  if (abortControllerRef.current) {
    abortControllerRef.current.abort(); // Hủy request cũ còn treo
  }
  const controller = new AbortController();
  abortControllerRef.current = controller;

  setLoading(true); // Tự động khóa Pressable qua disabled={loading}
  setError('');
  try {
    const items = await fetchCourses({ signal: controller.signal });
    setData(items);
  } catch (err) {
    if (err?.name === 'AbortError') return;
    setError(err?.message || 'Không thể tải danh sách khóa học.');
  } finally {
    if (abortControllerRef.current === controller) {
      abortControllerRef.current = null;
      setLoading(false); // Mở khóa lại nút sau khi hoàn tất
    }
  }
};
```
*(Lưu ý học liệu `Bài_2-0033`: ví dụ DartPad minh họa cùng nguyên lý chuẩn hóa JSON thành `{ id, title, desc }` và hiển thị vòng xoay đang tải; ở bài thực hành này em cài đặt trực tiếp bằng React Native Expo JS.)*

## Đoạn code chính cho từng chức năng & màn hình
### 1. Gọi REST API thật, hỗ trợ AbortSignal & chuẩn hóa { id, title, desc }
- **Tệp phụ trách:** `src/api/coursesApi.js`
- **Cách hoạt động:** Theo gợi ý PC1 (`Bài_2-0018`, `Bài_2-0033`): truyền `signal` để hủy yêu cầu cũ, kiểm tra `response.ok` và `Array.isArray(data)` rồi chỉ giữ 3 trường UI cần dùng (`id`, `title`, `desc`).

```js
export async function fetchCourses({ signal } = {}) {
  const response = await fetch('https://jsonplaceholder.typicode.com/posts', { signal });
  if (!response.ok) {
    throw new Error(`Máy chủ trả về mã lỗi HTTP ${response.status}`);
  }
  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error('Dữ liệu API trả về không đúng định dạng mảng.');
  }
  return data
    .filter((item) => item && item.id != null && typeof item.title === 'string')
    .slice(0, 20)
    .map((item) => ({
      id: item.id,
      title: item.title,
      desc: typeof item.body === 'string' ? item.body : '',
    }));
}
```

### 2. Khóa nút disabled={loading} & hủy yêu cầu cũ bằng AbortController
- **Tệp phụ trách:** `App.js`
- **Cách hoạt động:** Ngăn bấm "Tải lại" liên tục gây trùng request; nếu rời màn hình hoặc gọi lại khi request cũ còn treo thì hủy ngay bằng `abortControllerRef` và bỏ qua `AbortError`.

```js
const abortControllerRef = useRef(null);

const loadData = async () => {
  if (abortControllerRef.current) {
    abortControllerRef.current.abort();
  }
  const controller = new AbortController();
  abortControllerRef.current = controller;

  setLoading(true);
  setError('');
  try {
    const items = await fetchCourses({ signal: controller.signal });
    setData(items);
  } catch (err) {
    if (err?.name === 'AbortError') return;
    setError(err?.message || 'Không thể tải danh sách khóa học.');
  } finally {
    if (abortControllerRef.current === controller) {
      abortControllerRef.current = null;
      setLoading(false);
    }
  }
};
```

### 3. Tìm kiếm không phân biệt hoa thường trên searchQuery
- **Tệp phụ trách:** `App.js`
- **Cách hoạt động:** Chuyển từ khóa, `title` và `desc` về chữ thường bằng `.toLowerCase()` rồi lọc với `.includes()`.

```js
const normalized = searchQuery.trim().toLowerCase();
const filteredCourses = data.filter(
  (item) =>
    item.title.toLowerCase().includes(normalized) ||
    item.desc.toLowerCase().includes(normalized)
);
```

### 4. Chuyển đổi giao diện theo 3 trạng thái & khóa nút khi đang tải
- **Tệp phụ trách:** `App.js`
- **Cách hoạt động:** Nút "Tải lại" có `disabled={loading}` để chặn bấm lặp; màn hình ưu tiên `ActivityIndicator` khi tải, khung lỗi kèm "Thử lại" khi có `error`, và `FlatList` khi thành công.

```js
<Pressable
  onPress={loadData}
  disabled={loading}
  style={[styles.retryBtn, loading && styles.disabledBtn]}
>
  <Text style={styles.retryText}>{loading ? 'Đang tải...' : 'Tải lại'}</Text>
</Pressable>

{loading ? (
  <ActivityIndicator size="large" color="#b85d34" />
) : error ? (
  <Pressable onPress={loadData} disabled={loading}><Text>Thử lại</Text></Pressable>
) : (
  <FlatList
    data={filteredCourses}
    keyExtractor={(item) => String(item.id)}
    renderItem={({ item }) => <CourseCard course={item} />}
    ListEmptyComponent={<Text>Không có kết quả</Text>}
  />
)}
```

## Công nghệ & phiên bản
- React Native `0.88.0`, Expo SDK `58` (khớp Expo Go 58.0.7), React `19.3.0`, JavaScript (`.js`)
- REST API: https://jsonplaceholder.typicode.com/posts

## Cách chạy (tương thích Expo Go 58.0.7 — SDK 58)
### Bước 1: Mở đúng thư mục dự án, cài đặt & đồng bộ SDK 58
> Đảm bảo Terminal đang đứng bên trong thư mục có tệp `package.json` (gõ `dir` trên Windows hoặc `ls` trên macOS/Linux để kiểm tra) và chạy `npm install` **trước** các lệnh `npx expo ...`.

```bash
cd th02-course-api
npm install --legacy-peer-deps
npm install expo@~58.0.0
npx expo install expo@~58.0.0 --fix
npx expo-doctor
```

### Bước 2: Khởi chạy (chọn theo tình trạng mạng)

**Trường hợp 1 — Máy tính và điện thoại dùng chung mạng Wi-Fi (cùng mạng LAN):**
```bash
npx expo start
```
Mở **Expo Go** trên điện thoại và quét mã QR hiện trong Terminal.

**Trường hợp 2 — Máy tính dùng Wi-Fi/mạng dây, điện thoại dùng 5G/4G (khác mạng):**
- **Cách 2A (khuyên dùng — tránh lỗi `@expo/ngrok` trên Windows):**
  ```bash
  npx expo login
  npx expo start --tunnel
  ```
  Đăng nhập cùng tài khoản Expo với điện thoại rồi quét mã QR.
- **Cách 2B (không cần đăng nhập / tunnel):**
  Bật **Điểm phát sóng cá nhân (Hotspot)** trên điện thoại, cho máy tính kết nối vào mạng Wi-Fi đó, rồi chạy:
  ```bash
  npx expo start
  ```

**Trường hợp 3 — Chạy thử trên trình duyệt máy tính (Web):**
```bash
npx expo install react-dom react-native-web @expo/metro-runtime
npx expo start --web
```

### Khắc phục lỗi thường gặp
- **`ConfigError: Cannot determine the project's Expo SDK version because the module 'expo' is not installed`**: do đứng sai thư mục (không có `package.json`) hoặc chưa cài `node_modules`. Hãy `cd th02-course-api` rồi chạy `npm install --legacy-peer-deps` và `npm install expo@~58.0.0` trước khi chạy `npx expo start`.
- **`CommandError: Couldn't create a signed tunnel URL` hoặc lỗi cài `@expo/ngrok` trên Windows**: chạy `npx expo login` trước rồi mới chạy `npx expo start --tunnel`, hoặc dùng **Hotspot** (Cách 2B).
- **Cảnh báo `remove the "web" string from the platforms array`**: chưa cài gói web — chạy `npx expo install react-dom react-native-web @expo/metro-runtime` rồi chạy `npx expo start --web`.
- **Dòng vàng `An update for expo is available: 58.0.x -> ~58.1.x`**: chỉ là thông báo bản vá nhỏ trong cùng SDK 58, không phải lỗi lệch phiên bản.

- Repository: https://github.com/TEN-GITHUB/th02-course-api
- **Môi trường kiểm thử**: Ghi rõ điện thoại Android/iOS và phiên bản Expo Go (SDK 58) đã chạy thử.

## Tự kiểm thử
- Có mạng: tải và hiển thị danh sách từ JSONPlaceholder: **CHƯA THỬ**
- Tìm kiếm có từ khóa khớp tiêu đề hoặc nội dung: **CHƯA THỬ**
- Tìm kiếm không khớp hiển thị "Không có kết quả": **CHƯA THỬ**
- Mất mạng → hiện lỗi dễ hiểu, bật lại → nhấn Thử lại thành công: **CHƯA THỬ**

## Sử dụng AI trên PLAI & Prompt Cards (PC1–PC5)
> Tuân thủ lưu ý giảng viên: chỉ tham khảo giáo trình và hỏi AI trong hệ thống **PLAI** (không dùng AI bên ngoài làm sai lệch đánh giá), hoàn thành đầy đủ cả 5 thẻ PC1–PC5 cho mỗi bài.

- **PC1 — Hiểu bài**: CHƯA ĐÁNH DẤU
- **PC2 — Chọn cách làm**: CHƯA ĐÁNH DẤU
- **PC3 — Hỗ trợ viết mã**: CHƯA ĐÁNH DẤU
- **PC4 — Gỡ lỗi và rà soát**: CHƯA ĐÁNH DẤU
- **PC5 — Tự kiểm thử**: CHƯA ĐÁNH DẤU

### Ghi chú quá trình học với PLAI
- Em đã hỏi PLAI về cách kết hợp try/catch/finally trong fetchCourses() để tránh kẹt ActivityIndicator khi mất mạng, sau đó tự bổ sung kiểm tra response.ok và khóa nút Tải lại khi đang tải.
