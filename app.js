import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

const supabase = createClient('URL_ANDA', 'KEY_ANDA')

// Menambah data dengan status default 'pending'
async function tambahPickup() {
    const nama = document.getElementById('nama').value;
    await supabase.from('pickups').insert([{ nama_pengirim: nama, status: 'pending' }]);
    document.getElementById('nama').value = '';
}

// Update status
window.updateStatus = async (id, statusSekarang) => {
    const statusBaru = statusSekarang === 'pending' ? 'done' : 'pending';
    await supabase.from('pickups').update({ status: statusBaru }).eq('id', id);
}

// Render dengan logic status
function render(data) {
    const list = document.getElementById('list');
    list.innerHTML = data.map(item => `
        <div class="card">
            <div>
                <strong>${item.nama_pengirim}</strong><br>
                <small>Status: ${item.status}</small>
            </div>
            <button class="status-btn ${item.status}" onclick="updateStatus('${item.id}', '${item.status}')">
                ${item.status === 'pending' ? 'Proses' : 'Selesai'}
            </button>
        </div>
    `).join('');
}

// Listener real-time
supabase.channel('any').on('postgres_changes', { event: '*', schema: 'public', table: 'pickups' }, () => {
    fetchData();
}).subscribe();

async function fetchData() {
    const { data } = await supabase.from('pickups').select('*').order('created_at', { ascending: false });
    render(data);
}
fetchData();