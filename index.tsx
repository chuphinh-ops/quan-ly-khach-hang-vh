import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue, push, set, remove, update } from 'firebase/database';

// Cấu hình Firebase được chuyển trực tiếp vào đây
const firebaseConfig = {
  apiKey: "AIzaSyAJ9mR3CiTMg3VAiW5JquICaHiIFppenHs",
  authDomain: "quan-ly-khach-hang-vh.firebaseapp.com",
  databaseURL: "https://quan-ly-khach-hang-vh-default-rtdb.firebaseio.com",
  projectId: "quan-ly-khach-hang-vh",
  storageBucket: "quan-ly-khach-hang-vh.firebasestorage.app",
  messagingSenderId: "604985960662",
  appId: "1:604985960662:web:83d280a7810f43bcf64177"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

interface Customer {
  id: string;
  name: string;
  phone: string;
}

const App = () => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  useEffect(() => {
    const customersRef = ref(db, 'customers/');
    const unsubscribe = onValue(customersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const customersArray = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        }));
        setCustomers(customersArray);
      } else {
        setCustomers([]);
      }
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const handleEditClick = (customer: Customer) => {
    setEditingCustomer(customer);
    setName(customer.name);
    setPhone(customer.phone);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingCustomer(null);
    setName('');
    setPhone('');
    setError('');
  };

  const handleDelete = (customerId: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa khách hàng này không?')) {
      const customerRef = ref(db, `customers/${customerId}`);
      remove(customerRef).catch((err) => {
        setError('Đã có lỗi xảy ra khi xóa. Vui lòng thử lại.');
        console.error(err);
      });
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError('Vui lòng nhập đầy đủ tên và số điện thoại.');
      return;
    }
    if (!/^\d+$/.test(phone.trim())) {
      setError('Số điện thoại chỉ được chứa các chữ số.');
      return;
    }

    if (editingCustomer) {
      // Update logic
      const customerRef = ref(db, `customers/${editingCustomer.id}`);
      update(customerRef, { name: name.trim(), phone: phone.trim() })
        .then(() => {
          handleCancelEdit();
        })
        .catch((err) => {
          setError('Đã có lỗi xảy ra khi cập nhật. Vui lòng thử lại.');
          console.error(err);
        });
    } else {
      // Create logic
      const newCustomer = { name: name.trim(), phone: phone.trim() };
      const customersListRef = ref(db, 'customers');
      const newCustomerRef = push(customersListRef);

      set(newCustomerRef, newCustomer)
        .then(() => {
          setName('');
          setPhone('');
          setError('');
        })
        .catch((err) => {
          setError('Đã có lỗi xảy ra khi gửi dữ liệu. Vui lòng thử lại.');
          console.error(err);
        });
    }
  };

  return (
    <div className="container">
      <header>
        <h1>Quản lý thông tin khách hàng</h1>
        <p className="subtitle">Dữ liệu được lưu trữ với Firebase Realtime Database</p>
      </header>
      <main>
        <section className="form-section">
          <h2>{editingCustomer ? 'Cập nhật thông tin' : 'Nhập thông tin'}</h2>
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="name">Tên khách hàng</label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nguyễn Văn A"
                required
                aria-required="true"
              />
            </div>
            <div className="form-group">
              <label htmlFor="phone">Số điện thoại</label>
              <input
                type="tel"
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0912345678"
                required
                aria-required="true"
              />
            </div>
            {error && <p className="error-message" role="alert">{error}</p>}
            <div className="form-buttons">
              <button type="submit">{editingCustomer ? 'Lưu thay đổi' : 'Gửi thông tin'}</button>
              {editingCustomer && (
                <button type="button" className="cancel-btn" onClick={handleCancelEdit}>Hủy</button>
              )}
            </div>
          </form>
        </section>

        <section className="list-section">
          <h2>Danh sách khách hàng</h2>
           {loading ? (
             <p className="empty-list">Đang tải dữ liệu...</p>
          ) : customers.length === 0 ? (
            <p className="empty-list">Chưa có khách hàng nào được thêm.</p>
          ) : (
            <ul className="customer-list">
              {customers.map((customer) => (
                <li key={customer.id} className="customer-item">
                  <div className="customer-info">
                    <span className="customer-name">{customer.name}</span>
                    <span className="customer-phone">{customer.phone}</span>
                  </div>
                  <div className="action-buttons">
                    <button onClick={() => handleEditClick(customer)} className="action-btn edit-btn" aria-label={`Sửa ${customer.name}`}></button>
                    <button onClick={() => handleDelete(customer.id)} className="action-btn delete-btn" aria-label={`Xóa ${customer.name}`}></button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
};

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}