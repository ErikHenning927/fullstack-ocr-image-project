import { useEffect, useMemo, useState } from 'react';

import { listPhotos, deletePhoto, deleteAllPhotos, deleteMultiplePhotos, API_BASE_URL } from '../api';
import type { Photo } from '../types';

export function HistoryPage() {
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const data = await listPhotos({ startDate, endDate });
        setPhotos(data);
        setSelectedIds([]);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [startDate, endDate]);

  const title = useMemo(() => {
    if (startDate || endDate) {
      const format = (raw: string) => {
        if (!raw) return '...';
        const [y, m, d] = raw.split('-');
        return `${d}/${m}/${y}`;
      };
      return `Período: ${format(startDate)} até ${format(endDate)}`;
    }
    return 'Historico completo';
  }, [startDate, endDate]);

  const toggleSelectAll = () => {
    if (selectedIds.length === photos.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(photos.map(p => p.id));
    }
  };

  const toggleSelectOne = (id: number) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const exportToCSV = () => {
    if (photos.length === 0) return;

    const dataToExport = selectedIds.length > 0 
      ? photos.filter(p => selectedIds.includes(p.id))
      : photos;

    const headers = ['ID', 'Matricula', 'Local', 'Classificacao', 'Produto/Modelo', 'Codigo Item', 'Marca', 'Serial', 'Data Criacao'];
    const rows = dataToExport.map(photo => {
      return [
        photo.id,
        `"${photo.employeeId || photo.matricula || 'N/A'}"`,
        `"${photo.location || 'N/A'}"`,
        `"${photo.classification || 'N/A'}"`,
        `"${photo.productName || 'N/A'} - ${photo.model || 'N/A'}"`,
        `"${photo.registrationCode || 'N/A'}"`,
        `"${photo.brand || 'N/A'}"`,
        `"${photo.serialNumber || 'N/A'}"`,
        `"${formatDate(photo.createdAt)}"`
      ];
    });

    const csvContent = [
      headers.join(';'),
      ...rows.map(row => row.join(';'))
    ].join('\n');

    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `historico_fotos_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Deseja realmente excluir este registro?')) return;

    try {
      await deletePhoto(id);
      setPhotos(prev => prev.filter(p => p.id !== id));
      setSelectedIds(prev => prev.filter(i => i !== id));
    } catch (error) {
      console.error('Erro ao deletar:', error);
      alert('Erro ao excluir registro.');
    }
  };

  const handleDeleteSelected = async () => {
    const count = selectedIds.length;
    if (count === 0) return;

    const isAll = count === photos.length;
    const msg = isAll 
      ? 'Deseja realmente excluir TODOS os registros visíveis?' 
      : `Deseja realmente excluir os ${count} registros selecionados?`;

    if (!confirm(msg)) return;

    try {
      setLoading(true);
      if (isAll && !startDate && !endDate) {
        await deleteAllPhotos();
      } else {
        await deleteMultiplePhotos(selectedIds);
      }
      setPhotos(prev => prev.filter(p => !selectedIds.includes(p.id)));
      setSelectedIds([]);
      alert(`${count} registro(s) excluído(s) com sucesso.`);
    } catch (error) {
      console.error('Erro ao deletar selecionados:', error);
      alert('Erro ao excluir registros.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string | undefined): string => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    // Adiciona 3 horas porque o backend está em UTC
    date.setHours(date.getHours() + 3);
    return date.toLocaleString('pt-BR');
  };

  return (
    <section className="panel reveal">
      <div className="history-head">
        <div>
          <h2>Historico de Fotos</h2>
          <p className="subtitle">{title}</p>
        </div>

        <div className="filters">
          {photos.length > 0 && (
            <label className="checkbox-container">
              <input 
                type="checkbox" 
                checked={selectedIds.length === photos.length && photos.length > 0} 
                onChange={toggleSelectAll} 
              />
              <span>Selecionar Tudo</span>
            </label>
          )}

          {selectedIds.length > 0 && (
            <button 
              className="btn-delete-selected" 
              onClick={handleDeleteSelected}
              disabled={loading}
            >
              🗑️ Deletar ({selectedIds.length})
            </button>
          )}

          <button 
            className="btn-export" 
            onClick={exportToCSV}
            disabled={photos.length === 0 || loading}
          >
            Exportar {selectedIds.length > 0 ? `(${selectedIds.length})` : ''}
          </button>
          
          <div className="date-filters">
            <div className="date-input-wrapper" data-placeholder="Data Inicial">
              <input 
                type="date" 
                value={startDate} 
                onChange={(e) => setStartDate(e.target.value)} 
                title="Data inicial"
              />
              <span className="custom-date-display">
                {startDate ? startDate.split('-').reverse().join('/') : 'DD/MM/AAAA'}
              </span>
            </div>
            <span>até</span>
            <div className="date-input-wrapper" data-placeholder="Data Final">
              <input 
                type="date" 
                value={endDate} 
                onChange={(e) => setEndDate(e.target.value)} 
                title="Data final"
              />
              <span className="custom-date-display">
                {endDate ? endDate.split('-').reverse().join('/') : 'DD/MM/AAAA'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {loading ? <p className="feedback">Carregando...</p> : null}

      {!loading && photos.length === 0 ? (
        <p className="feedback">Nenhuma foto encontrada com este filtro.</p>
      ) : null}

      <div className="gallery">
        {photos.map((photo: Photo) => (
          <article key={photo.id} className="photo-card reveal-delay">
            <div className="photo-card-top">
              <div className="selection-overlay">
                <input 
                  type="checkbox" 
                  checked={selectedIds.includes(photo.id)} 
                  onChange={() => toggleSelectOne(photo.id)} 
                />
              </div>
              <img src={`${API_BASE_URL}/photos/${photo.id}/image`} alt={`Produto ${photo.productName}`} loading="lazy" />
            </div>
            <div className="photo-meta">
              <strong>Produto: {photo.productName || 'N/A'}</strong>
              <span>Modelo: {photo.model || 'N/A'}</span>
              <span>Código item: {photo.registrationCode || 'N/A'}</span>
              <span>Marca: {photo.brand || 'N/A'}</span>
              <span>Serial: {photo.serialNumber || 'N/A'}</span>
              <span>Data Criação: {formatDate(photo.createdAt)}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
