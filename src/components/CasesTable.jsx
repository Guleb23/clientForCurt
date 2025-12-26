import React, { useMemo, useState } from 'react';
import {
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    getPaginationRowModel,
    useReactTable
} from '@tanstack/react-table';
import { Calendar, FileText, User, Users } from 'lucide-react';
import api from '../services/authService';
import StatusIcon from './StatusIcon';
import { getCaseStatus, getStatusStyles } from '../utils/getCaseStatus';

const CasesTable = ({ cases, loading, fetchUserCases, onEditCase, onDetailInfo }) => {
    const [selectedCase, setSelectedCase] = useState(null);

    const mapCaseToTableRow = (caseItem) => {
        const instances = [...(caseItem.instances || [])]
            .sort((a, b) => {
                if (!a.dateOfResult && !b.dateOfResult) return 0;
                if (!a.dateOfResult) return 1;
                if (!b.dateOfResult) return -1;
                return new Date(a.dateOfResult) - new Date(b.dateOfResult);
            });

        return {
            id: caseItem.id,
            nomerOfCase: caseItem.nomerOfCase,
            curt: { curtName: caseItem.curt?.curtName || caseItem.nameOfCurt || '' },
            applicant: caseItem.applicant,
            defendant: caseItem.defendant,
            thirdParties: caseItem.thirdParties || caseItem.third || '',
            reason: caseItem.reason,
            dateOfCurt: caseItem.dateOfCurt,
            responsible: caseItem.userFIO || '',
            dateOfResult: caseItem.dateOfResult,
            resultOfCurt: caseItem.resultOfCurt,
            instances,
            notes: caseItem.notes || '',
            isMarkeredByAdmin: caseItem.isMarkeredByAdmin || false,
            isUnMarkeredByAdmin: caseItem.isUnMarkeredByAdmin || false
        };
    };


    const tableData = useMemo(() => cases.map(mapCaseToTableRow), [cases]);

    const handleEditCase = (caseData) => onEditCase && onEditCase(caseData);

    const handleDeleteCase = async (caseId) => {
        if (!window.confirm('Вы уверены, что хотите удалить это дело?')) return;
        try {
            await api.delete(`/case/${caseId}`);
            fetchUserCases();
            alert('Дело успешно удалено');
        } catch (error) {
            console.error('Error deleting case:', error);
            alert('Ошибка при удалении дела');
        }
    };

    const handleArchiveCase = async (caseId) => {
        try {
            await api.patch(`/case/archive/${caseId}`, { isArchived: true });
            fetchUserCases();
            alert('Дело перемещено в архив');
        } catch (error) {
            console.error('Archive error:', error);
            alert('Ошибка архивации');
        }
    };

    const columns = useMemo(() => {
        // Динамические колонки инстанций
        const instanceColumns = [];
        const maxInstances = Math.max(...cases.map(c => (c.instances?.length || 0)), 0);

        for (let i = 0; i < maxInstances; i++) {
            instanceColumns.push(
                {
                    accessorFn: row => row.instances[i]?.dateOfResult || '',
                    id: `instance${i + 1}Date`,
                    header: `Дата решения ${i + 1} инстанции`,
                    cell: info => info.getValue() ? new Date(info.getValue()).toLocaleDateString('ru-RU') : '-',
                    size: 130
                },
                {
                    accessorFn: row => row.instances[i]?.report,
                    id: `instance${i + 1}Complaint`,
                    header: `Жалоба на ${i + 1} инстанцию`,
                    cell: info => info.getValue(),
                    size: 120
                }
            );
        }

        return [
            {
                accessorKey: 'nomerOfCase',
                header: '№ дела',
                cell: info => {
                    const status = getCaseStatus(info.row.original.dateOfResult, info.row.original.isMarkeredByAdmin, info.row.original.isUnMarkeredByAdmin);
                    return (
                        <div style={{ fontWeight: '600', color: '#1a365d', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            {status && <StatusIcon status={status.status} />}
                            {info.getValue()}
                        </div>
                    );
                },
                size: 120
            },
            {
                accessorKey: 'curt.curtName',
                header: 'Наименование суда',
                size: 180
            },
            {
                accessorKey: 'applicant',
                header: 'Истец',
                cell: info => <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}><User size={12} />{info.getValue()}</div>,
                size: 150
            },
            {
                accessorKey: 'defendant',
                header: 'Ответчик',
                cell: info => <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}><User size={12} />{info.getValue()}</div>,
                size: 150
            },
            {
                accessorKey: 'thirdParties',
                header: 'Третьи лица, Заинтересованные лица',
                cell: info => <div style={{ fontSize: '12px', fontStyle: 'italic', color: '#718096', display: 'flex', alignItems: 'center', gap: '4px' }}><Users size={12} />{info.getValue() || '-'}</div>,
                size: 200
            },
            {
                accessorKey: 'reason',
                header: 'Предмет спора',
                size: 200
            },
            {
                accessorKey: 'dateOfCurt',
                header: 'Судебное заседание',
                cell: info => {
                    const date = info.getValue();
                    return date ? new Date(date).toLocaleDateString('ru-RU') : 'Не назначено';
                },
                size: 150
            },
            {
                accessorKey: 'responsible',
                header: 'Ответственный исполнитель',
                size: 150
            },
            {
                accessorKey: 'dateOfResult',
                header: 'Дата оглашения судом решения',
                cell: info => info.getValue() ? new Date(info.getValue()).toLocaleDateString('ru-RU') : '-',
                size: 150
            },
            ...instanceColumns,
            {
                accessorKey: 'notes',
                header: 'Примечание',
                size: 180
            },
            {
                id: 'actions',
                header: 'Действия',
                cell: info => {
                    const row = info.row.original;
                    return (
                        <div style={{ display: 'flex', gap: '6px' }}>
                            <button style={{ padding: '4px 8px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '11px' }}
                                onClick={e => { e.stopPropagation(); handleEditCase(row.id); }}>✏️</button>
                            <button style={{ padding: '4px 8px', backgroundColor: '#718096', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '11px' }}
                                onClick={e => { e.stopPropagation(); handleArchiveCase(row.id); }}>📦</button>
                            <button style={{ padding: '4px 8px', backgroundColor: '#e53e3e', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '11px' }}
                                onClick={e => { e.stopPropagation(); handleDeleteCase(row.id); }}>🗑️</button>
                        </div>
                    );
                },
                size: 140
            }
        ];
    }, [cases]);

    const table = useReactTable({
        data: tableData,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: { pagination: { pageSize: 10 } }
    });

    if (loading) {
        return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px', color: '#4a5568' }}>Загрузка дел...</div>;
    }

    if (!cases || cases.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '40px', color: '#718096', border: '2px dashed #e2e8f0', borderRadius: '8px', margin: '20px 0' }}>
                <FileText size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
                <div style={{ fontSize: '18px', marginBottom: '8px' }}>Дела не найдены</div>
                <div>Создайте первое дело, чтобы увидеть его здесь</div>
            </div>
        );
    }

    return (
        <div style={{ background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', margin: '20px 0', overflowX: 'auto' }}>
            <table style={{ width: 'max-content', minWidth: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    {table.getHeaderGroups().map(headerGroup => (
                        <tr key={headerGroup.id} style={{ backgroundColor: '#f7fafc', borderBottom: '2px solid #e2e8f0' }}>
                            {headerGroup.headers.map(header => (
                                <th key={header.id} colSpan={header.colSpan} style={{
                                    padding: '10px 8px', textAlign: 'left', fontWeight: '600', fontSize: '11px',
                                    textTransform: 'uppercase', color: '#4a5568', letterSpacing: '0.05em',
                                    cursor: header.column.getCanSort() ? 'pointer' : 'default', userSelect: 'none',
                                    width: header.getSize(), minWidth: header.column.columnDef.size || 100,
                                    border: '1px solid #e2e8f0', whiteSpace: 'nowrap', position: 'sticky',
                                    top: 0, zIndex: 10
                                }} onClick={header.column.getToggleSortingHandler()}>
                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                </th>
                            ))}
                        </tr>
                    ))}
                </thead>
                <tbody>
                    {table.getRowModel().rows.map(row => {
                        const status = getCaseStatus(row.original.dateOfResult, row.original.isMarkeredByAdmin, row.original.isUnMarkeredByAdmin);
                        const rowStyles = status ? getStatusStyles(status.status) : {};
                        return (
                            <tr key={row.id} style={{ borderBottom: '1px solid #f1f5f9', cursor: 'pointer', transition: 'background-color 0.2s', ...rowStyles }} onClick={() => onDetailInfo(row.original)}>
                                {row.getVisibleCells().map(cell => (
                                    <td key={cell.id} style={{ padding: '8px', fontSize: '11px', color: '#2d3748', borderBottom: '1px solid #f1f5f9', borderRight: '1px solid #f1f5f9', verticalAlign: 'top', minWidth: cell.column.columnDef.size || 100 }}>
                                        <div style={{ minHeight: '32px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </div>
                                    </td>
                                ))}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

export default CasesTable;
