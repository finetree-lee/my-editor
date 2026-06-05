import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as XLSX from 'xlsx';
import './excel.css';

const excelTypes = [
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
  'text/csv',
];

const sampleRows = [
  { name: '홍길동', email: 'hong@example.com', department: '영업팀', phone: '010-1234-5678' },
  { name: '김민지', email: 'minji@example.com', department: '구매팀', phone: '010-2222-3333' },
  { name: '이준호', email: 'junho@example.com', department: '물류팀', phone: '010-4444-5555' },
];

const formatFileSize = (size) => {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
};

const isExcelFile = (file) => {
  const lowerName = file.name.toLowerCase();
  return excelTypes.includes(file.type) || lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls') || lowerName.endsWith('.csv');
};

const readExcelFile = async (file) => {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data);
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

  return {
    sheetName: firstSheetName,
    rows,
  };
};

const downloadSampleExcel = () => {
  const worksheet = XLSX.utils.json_to_sheet(sampleRows);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sample');
  XLSX.writeFile(workbook, 'sample-excel-upload.xlsx');
};

const downloadRowsAsExcel = ({ rows, sheetName, fileName }) => {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName || 'Sheet1');
  XLSX.writeFile(workbook, fileName || 'uploaded-excel-data.xlsx');
};

export const ExcelUpload = () => {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState('엑셀 파일을 선택하거나 끌어다 놓으세요.');
  const [isDragging, setIsDragging] = useState(false);
  const [sheetName, setSheetName] = useState('');
  const [rows, setRows] = useState([]);
  const [columns, setColumns] = useState([]);

  const selectFile = async (nextFile) => {
    if (!nextFile) return;

    if (!isExcelFile(nextFile)) {
      setFile(null);
      setRows([]);
      setColumns([]);
      setSheetName('');
      setMessage('xlsx, xls, csv 파일만 업로드할 수 있습니다.');
      return;
    }

    try {
      const result = await readExcelFile(nextFile);
      const nextColumns = Array.from(
        result.rows.reduce((keys, row) => {
          Object.keys(row).forEach((key) => keys.add(key));
          return keys;
        }, new Set()),
      );

      setFile(nextFile);
      setSheetName(result.sheetName);
      setRows(result.rows);
      setColumns(nextColumns);
      setMessage(`${result.rows.length}개 행을 읽었습니다.`);
    } catch (error) {
      console.error(error);
      setFile(null);
      setRows([]);
      setColumns([]);
      setSheetName('');
      setMessage('엑셀 파일을 읽는 중 오류가 발생했습니다.');
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    selectFile(event.dataTransfer.files?.[0]);
  };

  const handleUpload = () => {
    if (!file) {
      setMessage('먼저 업로드할 파일을 선택하세요.');
      return;
    }

    setMessage(`${file.name} 데이터 ${rows.length}개 행을 읽었습니다.`);
  };

  const handleDownload = () => {
    if (!file || rows.length === 0) {
      downloadSampleExcel();
      setMessage('샘플 엑셀 파일을 다운로드했습니다.');
      return;
    }

    downloadRowsAsExcel({
      rows,
      sheetName,
      fileName: file.name,
    });
    setMessage(`${file.name} 파일을 다운로드했습니다.`);
  };

  return (
    <main className="excel-page">
      <section className="excel-panel">
        <div className="excel-header">
          <span>Excel Upload</span>
          <h1>엑셀 파일 업로드</h1>
        </div>

        <div
          className={`upload-zone ${isDragging ? 'is-dragging' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragEnter={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') inputRef.current?.click();
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={(event) => selectFile(event.target.files?.[0])}
          />
          <strong>{file ? file.name : '파일 선택'}</strong>
          <p>{message}</p>
        </div>

        {file ? (
          <dl className="file-info">
            <div>
              <dt>파일명</dt>
              <dd>{file.name}</dd>
            </div>
            <div>
              <dt>시트</dt>
              <dd>{sheetName || '-'}</dd>
            </div>
            <div>
              <dt>크기</dt>
              <dd>{formatFileSize(file.size)}</dd>
            </div>
            <div>
              <dt>수정일</dt>
              <dd>{new Date(file.lastModified).toLocaleString()}</dd>
            </div>
          </dl>
        ) : null}

        <div className="excel-actions">
          <button type="button" onClick={handleDownload}>
            {file && rows.length > 0 ? '업로드 파일 다운로드' : '샘플 다운로드'}
          </button>
          <button type="button" onClick={() => inputRef.current?.click()}>
            파일 찾기
          </button>
          <button className="primary" type="button" onClick={handleUpload}>
            데이터 읽기
          </button>
        </div>
      </section>

      {rows.length > 0 ? (
        <section className="excel-table-panel">
          <div className="table-summary">
            <strong>읽은 데이터</strong>
            <span>{rows.length}행</span>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th key={column}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 50).map((row, rowIndex) => (
                  <tr key={`${rowIndex}-${JSON.stringify(row)}`}>
                    {columns.map((column) => (
                      <td key={column}>{String(row[column] ?? '')}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </main>
  );
};

createRoot(document.getElementById('root')).render(<ExcelUpload />);
