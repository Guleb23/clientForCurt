import React, { useState, useEffect } from 'react';
import api from '../services/authService';
import InstanceModal from './InstanceModal';

const CaseForm = ({ isOpen, onClose, onCaseCreated, editingCase = null, isEditing = false }) => {
    const [formData, setFormData] = useState({
        NomerOfCase: '',
        NameOfCurt: '',
        Applicant: '',
        Defendant: '',
        Reason: '',
        DateOfCurt: '',
        ResultOfCurt: '',
        DateOfResult: '',
        Third: '',
        Notes: ''
    });

    const [instances, setInstances] = useState([]);
    const [isInstanceModalOpen, setIsInstanceModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [editingInstance, setEditingInstance] = useState(null);
    const [isEditingInstance, setIsEditingInstance] = useState(false);

    const [courts, setCourts] = useState([]);
    const [loadingCourts, setLoadingCourts] = useState(false);

    useEffect(() => {
        if (isOpen) fetchCourts();
    }, [isOpen]);

    const fetchCourts = async () => {
        try {
            setLoadingCourts(true);
            const response = await api.get('/curt');
            setCourts(response.data);
        } catch (error) {
            console.error('Ошибка при загрузке списка судов:', error);
            setMessage('❌ Не удалось загрузить список судов');
        } finally {
            setLoadingCourts(false);
        }
    };

    useEffect(() => {
        if (isEditing && editingCase && courts.length > 0) {
            // Находим id суда по имени
            const selectedCourt = courts.find(court => court.curtName === editingCase.nameOfCurt);

            setFormData({
                NomerOfCase: editingCase.nomerOfCase || '',
                NameOfCurt: selectedCourt ? selectedCourt.id.toString() : '', // сохраняем id
                Applicant: editingCase.applicant || '',
                Defendant: editingCase.defendant || '',
                Reason: editingCase.reason || '',
                Third: editingCase.third || '',
                Notes: editingCase.notes || '',
                DateOfCurt: editingCase.dateOfCurt ? new Date(editingCase.dateOfCurt).toISOString().split('T')[0] : '',
                DateOfResult: editingCase.dateOfResult ? new Date(editingCase.dateOfResult).toISOString().split('T')[0] : '',
                ResultOfCurt: editingCase.resultOfCurt || ''
            });
            setInstances(editingCase.curtInstances || []);
        } else if (!isEditing) {
            setFormData({
                NomerOfCase: '',
                NameOfCurt: '',
                Applicant: '',
                Defendant: '',
                Reason: '',
                Third: '',
                Notes: '',
                DateOfCurt: '',
                DateOfResult: '',
                ResultOfCurt: ''
            });
            setInstances([]);
        }
    }, [isEditing, editingCase, courts]);


    const handleClose = () => {
        setFormData({
            NomerOfCase: '',
            NameOfCurt: '',
            Applicant: '',
            Defendant: '',
            Reason: '',
            DateOfCurt: '',
            ResultOfCurt: '',
            DateOfResult: '',
            Third: '',
            Notes: ''
        });
        setInstances([]);
        setMessage('');
        onClose();
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const getSelectedCourtName = () => {
        if (!formData.NameOfCurt) return '';
        const selectedCourt = courts.find(court => court.id.toString() === formData.NameOfCurt);
        return selectedCourt ? selectedCourt.curtName : '';
    };

    const handleInstanceAdded = (instanceData) => {
        setInstances([...instances, { ...instanceData, id: Date.now() }]);
    };

    const handleRemoveInstance = (index) => {
        setInstances(instances.filter((_, i) => i !== index));
    };

    const handleEditInstance = (instance, index) => {
        setEditingInstance({ ...instance, index });
        setIsEditingInstance(true);
        setIsInstanceModalOpen(true);
    };

    const handleUpdateInstance = (instanceId, updatedData) => {
        setInstances(instances.map(instance =>
            instance.id === instanceId ? { ...instance, ...updatedData } : instance
        ));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            const selectedCourt = courts.find(court => court.id.toString() === formData.NameOfCurt);
            const courtName = selectedCourt ? selectedCourt.curtName : '';

            const caseData = {
                NomerOfCase: formData.NomerOfCase,
                NameOfCurt: courtName, // отправляем название суда
                Applicant: formData.Applicant,
                Defendant: formData.Defendant,
                Reason: formData.Reason,
                Third: formData.Third,
                Notes: formData.Notes,
                DateOfCurt: formData.DateOfCurt ? new Date(formData.DateOfCurt) : null,
                DateOfResult: formData.DateOfResult ? new Date(formData.DateOfResult) : null,
                ResultOfCurt: formData.ResultOfCurt
            };
            if (isEditing && editingCase) {
                // Формируем объект CaseWithInstancesDTO
                const updateData = {
                    Case: caseData,
                    Instances: instances
                };

                await api.put(`/case/${editingCase.id}`, updateData);
                setMessage('✅ Дело успешно обновлено!');
            } else {
                // Создание нового дела
                const caseResponse = await api.post('/case/create', caseData);
                const caseId = caseResponse.data.id;

                if (instances.length > 0) {
                    await Promise.all(instances.map(instance => api.post(`/CurtInstance/${caseId}`, instance)));
                }

                setMessage('✅ Дело и инстанции успешно созданы!');
            }

            setTimeout(() => {
                handleClose();
                onCaseCreated && onCaseCreated();
            }, 1500);

        } catch (error) {
            setMessage(`❌ Ошибка при ${isEditing ? 'обновлении' : 'создании'} дела`);
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };


    if (!isOpen) return null;

    return (
        <>
            <div style={{
                position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                display: 'flex', justifyContent: 'center', alignItems: 'center',
                zIndex: 1000
            }}>
                <div style={{
                    background: 'white', borderRadius: '8px', padding: '24px',
                    width: '90%', maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto', position: 'relative'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #eee', paddingBottom: '15px' }}>
                        <h2 style={{ margin: 0, color: '#333' }}>{isEditing ? 'Редактировать дело' : 'Создать новое дело'}</h2>
                        <button onClick={handleClose} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#666' }}>×</button>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Номер дела *</label>
                                <input type="text" name="NomerOfCase" value={formData.NomerOfCase} onChange={handleChange} required
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px' }}
                                    placeholder="А40-12345/2024" />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Название суда *</label>
                                <select name="NameOfCurt" value={formData.NameOfCurt} onChange={handleChange} required disabled={loadingCourts}
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px', backgroundColor: loadingCourts ? '#f5f5f5' : 'white' }}>
                                    <option value="">Выберите суд...</option>
                                    {courts.map(court => <option key={court.id} value={court.id}>{court.curtName}</option>)}
                                </select>
                                {loadingCourts && <small style={{ color: '#666', fontSize: '12px' }}>Загрузка списка судов...</small>}
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Истец *</label>
                                <input type="text" name="Applicant" value={formData.Applicant} onChange={handleChange} required
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px' }} placeholder="ООО 'Ромашка'" />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Ответчик *</label>
                                <input type="text" name="Defendant" value={formData.Defendant} onChange={handleChange} required
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px' }} placeholder="ООО 'Василек'" />
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Третьи стороны *</label>
                            <input type="text" name="Third" value={formData.Third} onChange={handleChange} required
                                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px' }} placeholder="ООО 'Стройсервис'" />
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Примечание *</label>
                            <input type="text" name="Notes" value={formData.Notes} onChange={handleChange} required
                                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px' }} placeholder="Примечания" />
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Причина иска *</label>
                            <textarea name="Reason" value={formData.Reason} onChange={handleChange} required rows="3"
                                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', resize: 'vertical', fontSize: '14px' }} placeholder="Взыскание задолженности..." />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Дата заседания</label>
                                <input type="date" name="DateOfCurt" value={formData.DateOfCurt} onChange={handleChange}
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px' }} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Дата решения</label>
                                <input type="date" name="DateOfResult" value={formData.DateOfResult} onChange={handleChange}
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px' }} />
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Результат</label>
                            <input type="text" name="ResultOfCurt" value={formData.ResultOfCurt} onChange={handleChange} placeholder="Иск удовлетворен частично"
                                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px' }} />
                        </div>

                        {/* Инстанции */}
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                <label style={{ fontWeight: 'bold', fontSize: '14px' }}>Судебные инстанции</label>
                                <button type="button" onClick={() => setIsInstanceModalOpen(true)}
                                    style={{ padding: '6px 12px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>
                                    ＋ Добавить инстанцию
                                </button>
                            </div>

                            {instances.length > 0 ? (
                                <div style={{ border: '1px solid #eee', borderRadius: '4px', padding: '10px' }}>
                                    {instances.map((instance, index) => (
                                        <div key={instance.id} style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            padding: '8px',
                                            backgroundColor: index % 2 === 0 ? '#f8f9fa' : 'white',
                                            borderRadius: '4px'
                                        }}>
                                            <div style={{ flex: 1 }}>
                                                <strong>{instance.name}</strong>
                                                {instance.dateOfSession && ` - ${new Date(instance.dateOfSession).toLocaleDateString()}`}
                                                {instance.resultOfIstance && ` (${instance.resultOfIstance})`}
                                            </div>
                                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                                <button type="button" onClick={() => handleEditInstance(instance, index)}
                                                    style={{ background: 'none', border: 'none', color: '#007bff', cursor: 'pointer', fontSize: '14px', padding: '4px 8px', borderRadius: '4px' }}>✏️</button>
                                                <button type="button" onClick={() => handleRemoveInstance(index)}
                                                    style={{ background: 'none', border: 'none', color: '#dc3545', cursor: 'pointer', fontSize: '16px', padding: '4px 8px', borderRadius: '4px' }}>×</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div style={{ border: '1px dashed #ddd', borderRadius: '4px', padding: '20px', textAlign: 'center', color: '#6c757d' }}>
                                    Инстанции не добавлены
                                </div>
                            )}
                        </div>

                        {message && (
                            <div style={{
                                padding: '10px',
                                borderRadius: '4px',
                                backgroundColor: message.includes('✅') ? '#d4edda' : '#f8d7da',
                                color: message.includes('✅') ? '#155724' : '#721c24',
                                textAlign: 'center',
                                fontSize: '14px'
                            }}>
                                {message}
                            </div>
                        )}

                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                            <button type="button" onClick={handleClose}
                                style={{ padding: '10px 20px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' }}>
                                Отмена
                            </button>
                            <button type="submit" disabled={loading || loadingCourts}
                                style={{
                                    padding: '10px 20px',
                                    backgroundColor: (loading || loadingCourts) ? '#6c757d' : (isEditing ? '#ffc107' : '#007bff'),
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: (loading || loadingCourts) ? 'not-allowed' : 'pointer',
                                    fontSize: '14px'
                                }}>
                                {loading ? 'Сохранение...' : loadingCourts ? 'Загрузка...' : (isEditing ? 'Обновить дело' : 'Создать дело')}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <InstanceModal
                isOpen={isInstanceModalOpen}
                onClose={() => {
                    setIsInstanceModalOpen(false);
                    setIsEditingInstance(false);
                    setEditingInstance(null);
                }}
                onInstanceAdded={handleInstanceAdded}
                onInstanceUpdated={handleUpdateInstance}
                editingInstance={editingInstance}
                isEditing={isEditingInstance}
            />
        </>
    );
};

export default CaseForm;
