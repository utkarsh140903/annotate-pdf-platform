import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Document, Page, pdfjs } from 'react-pdf';
import { pdfAPI, highlightAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';
import './PDFViewer.css';





pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;
// backup CDN agar upar wala fail ho jaye
// pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

console.log('PDF.js version:', pdfjs.version); 

const PDFViewer = () => {
  
  const { uuid } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth(); 

  
  const [pdfData, setPdfData] = useState(null); 
  const [pdfFile, setPdfFile] = useState(null); 
  const [totalPages, setTotalPages] = useState(null); 
  const [currentPageNum, setCurrentPageNum] = useState(1); 
  const [zoomLevel, setZoomLevel] = useState(1.0);
  const [pdfHighlights, setPdfHighlights] = useState([]); 
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null); 
  const [selectedTextData, setSelectedTextData] = useState(null); 
  const [showNoteDlg, setShowNoteDlg] = useState(false); 
  const [noteContent, setNoteContent] = useState(''); 
  // const [highlightColor, setHighlightColor] = useState('#ffff00'); // color picker add 

 
  useEffect(() => {
    console.log('Loading PDF data for UUID:', uuid); 
    loadPDFData();
  }, [uuid]);


  useEffect(() => {
    if (pdfData) {
      console.log('PDF data loaded, now loading highlights...'); 
      loadHighlights();
    }
  }, [pdfData]);

  // PDF data aur file load krne ka function
  const loadPDFData = async () => {
    try {
      setIsLoading(true); 
      setErrorMsg(null); 
      
      console.log('API call kr rhe hain PDF metadata k liye...');

      // Pehle PDF ka metadata get krte hain
      const pdfMetaResponse = await pdfAPI.get(uuid);
      setPdfData(pdfMetaResponse.data.pdf);
      console.log('PDF metadata loaded:', pdfMetaResponse.data.pdf.title); 

      
      console.log('Ab PDF file download kr rhe hain...'); 
      const pdfFileResponse = await pdfAPI.getFile(uuid);
      const pdfFileBlob = new Blob([pdfFileResponse.data], { type: 'application/pdf' });
      setPdfFile(pdfFileBlob);
      console.log('PDF file blob created successfully'); 

    } catch (err) { 
      console.error('PDF load krne mein error:', err);
      if (err.response?.status === 404) {
        setErrorMsg('PDF nhi mili - 404 error');
      } else {
        setErrorMsg('PDF load nhi ho payi, koi technical problem hai'); 
      }
    } finally {
      setIsLoading(false); 
      console.log('PDF load process complete'); 
    }
  };

  // Highlights load krne ka function
  const loadHighlights = async () => {
    try {
      console.log('Highlights load kr rhe hain for PDF:', uuid); 
      const highlightsResponse = await highlightAPI.getByPDF(uuid);
      setPdfHighlights(highlightsResponse.data.highlights);
      console.log('Highlights loaded:', highlightsResponse.data.highlights.length); 
    } catch (err) {
      console.error('Highlights load krne mein error:', err);
      // highlights nhi load hone pe bhi PDF dekh skte hain
    }
  };

  // PDF document successfully load hone pe ye function call hota hai
  const onDocumentLoadSuccess = ({ numPages }) => {
    setTotalPages(numPages); 
    console.log('PDF document loaded successfully! Total pages:', numPages); 
  };

  
  const onDocumentLoadError = (pdfError) => {
    console.error('PDF document load mein error:', pdfError);
    setErrorMsg('PDF document load nhi ho payi, file corrupt ho sakti hai');
  };

  // Text selection handle krne ka function - highlighting k liye
  const handleTextSelection = () => {
    const textSelection = window.getSelection(); 
    if (textSelection.rangeCount === 0 || textSelection.toString().trim() === '') {
      
      return;
    }

    const selectionRange = textSelection.getRangeAt(0);
    const selectionRect = selectionRange.getBoundingClientRect();
    
    // PDF page container find krte hain
    const pdfPageContainer = document.querySelector(`[data-page-number="${currentPageNum}"]`);
    if (!pdfPageContainer) {
      console.log('Page container nhi mila'); 
      return;
    }

    const pageContainerRect = pdfPageContainer.getBoundingClientRect();
    
    // Page ke relative position calculate krte hain
    const relativeXPos = selectionRect.left - pageContainerRect.left;
    const relativeYPos = selectionRect.top - pageContainerRect.top;

    const selectedTextContent = textSelection.toString().trim();
    
    
    if (selectedTextContent.length > 2000) {
      setErrorMsg('Itni lambi text select nhi kr skte, chhoti text select kro');
      textSelection.removeAllRanges();
      return;
    }
    
    console.log('Text selected:', selectedTextContent.substring(0, 50) + '...'); 
    
    setSelectedTextData({
      text: selectedTextContent,
      pageNumber: currentPageNum, 
      boundingBox: {
        x: relativeXPos / zoomLevel,
        y: relativeYPos / zoomLevel,
        width: selectionRect.width / zoomLevel,
        height: selectionRect.height / zoomLevel
      },
      // Text layer position store krte hain precise highlighting k liye
      textLayerPosition: {
        start: {
          divIndex: 0,
          offset: 0
        },
        end: {
          divIndex: 0,
          offset: selectedTextContent.length
        }
      }
    });

    // Selection clear kr dete hain
    textSelection.removeAllRanges();
    setShowNoteDlg(true);
  };

 
  const saveHighlight = async () => {
    if (!selectedTextData) { 
      console.log('Koi text selected nhi hai'); 
      return;
    }

    try {
      console.log('Highlight save kr rhe hain...');
      
      const newHighlightData = {
        pdfUuid: uuid,
        pageNumber: selectedTextData.pageNumber,
        highlightedText: selectedTextData.text,
        boundingBox: selectedTextData.boundingBox,
        textLayerPosition: selectedTextData.textLayerPosition,
        color: '#ffff00', 
        note: noteContent 
      };

      const saveResponse = await highlightAPI.create(newHighlightData);
      console.log('Highlight saved successfully!'); 
      
      
      setPdfHighlights(prevHighlights => [...prevHighlights, saveResponse.data.highlight]);
      
      // State reset kr dete hain
      setSelectedTextData(null); 
      setShowNoteDlg(false); 
      setNoteContent('');

    } catch (saveErr) {
      console.error('Highlight save krne mein error:', saveErr);
      setErrorMsg('Highlight save nhi ho payi, dobara try kro');
    }
  };

  // Highlight delete krne ka function
  const deleteHighlight = async (highlightUuid) => {
    if (!window.confirm('Are you sure you want to delete this highlight?')) { 
      console.log('User ne highlight delete cancel kr diya'); 
      return;
    }

    try {
      console.log('Deleting highlight:', highlightUuid); 
      await highlightAPI.delete(highlightUuid);
      
      // State se highlight remove kr dete hain
      setPdfHighlights(prevHighlights => prevHighlights.filter(h => h.uuid !== highlightUuid));
      console.log('Highlight deleted successfully!'); 
    } catch (deleteErr) {
      console.error('Highlight delete krne mein error:', deleteErr);
      setErrorMsg('Highlight delete nhi ho payi, baad mein try kro');
    }
  };

  // Current page ke highlights render krne ka function
  const renderHighlights = () => {
    return pdfHighlights 
      .filter(highlightItem => highlightItem.pageNumber === currentPageNum)
      .map(highlightItem => ( 
        <div
          key={highlightItem.uuid}
          className="highlight-overlay"
          style={{
            position: 'absolute',
            left: `${highlightItem.boundingBox.x * zoomLevel}px`,
            top: `${highlightItem.boundingBox.y * zoomLevel}px`,
            width: `${highlightItem.boundingBox.width * zoomLevel}px`,
            height: `${highlightItem.boundingBox.height * zoomLevel}px`,
            backgroundColor: highlightItem.color,
            opacity: 0.3, 
            pointerEvents: 'all', // click events allow krte hain
            cursor: 'pointer',
            zIndex: 10
          }}
          onClick={() => {
            console.log('Highlight clicked for deletion:', highlightItem.uuid); 
            deleteHighlight(highlightItem.uuid);
          }}
          title={`"${highlightItem.highlightedText}"${highlightItem.note ? ` - ${highlightItem.note}` : ''}\nClick to delete`}
        />
      ));
  };

  
  const goToPrevPage = () => {
    setCurrentPageNum(prevPage => {
      const newPage = Math.max(prevPage - 1, 1);
      console.log('Going to previous page:', newPage); 
      return newPage;
    });
  };

  
  const goToNextPage = () => {
    setCurrentPageNum(prevPage => {
      const newPage = Math.min(prevPage + 1, totalPages || 1);
      console.log('Going to next page:', newPage); 
      return newPage;
    });
  };

 
  const zoomIn = () => {
    setZoomLevel(prevZoom => {
      const newZoom = Math.min(prevZoom + 0.2, 3.0); // max 300% zoom
      console.log('Zooming in to:', Math.round(newZoom * 100) + '%'); 
      return newZoom;
    });
  };

  
  const zoomOut = () => {
    setZoomLevel(prevZoom => {
      const newZoom = Math.max(prevZoom - 0.2, 0.5); // min 50% zoom
      console.log('Zooming out to:', Math.round(newZoom * 100) + '%'); 
      return newZoom;
    });
  };

 
  const resetZoom = () => {
    console.log('Resetting zoom to 100%'); 
    setZoomLevel(1.0); // 100% zoom
  };

  // Loading state display
  if (isLoading) { 
    return (
      <div className="pdf-viewer">
        <div className="loading-container">
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading PDF...</p> 
          </div>
        </div>
      </div>
    );
  }

  
  if (errorMsg) { 
    return (
      <div className="pdf-viewer">
        <div className="error-container">
          <h2>Error</h2> 
          <p>{errorMsg}</p> 
          <button onClick={() => {
            console.log('Navigating back to dashboard from error'); 
            navigate('/dashboard');
          }} className="back-btn">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pdf-viewer">
      {/* Header */}
      <header className="pdf-header">
        <div className="header-left">
          <button onClick={() => navigate('/dashboard')} className="back-btn">
            ← Back to Library
          </button>
          <h1 className="pdf-title">{pdfData?.title}</h1>
        </div>
        <div className="header-right">
          <span className="user-name">{user?.firstName} {user?.lastName}</span>
        </div>
      </header>

      {/* Controls */}
      <div className="pdf-controls">
        <div className="page-controls">
          {/* Previous page button */}
          <button onClick={goToPrevPage} disabled={currentPageNum <= 1}> 
            Previous
          </button>
          <span className="page-info">
            Page {currentPageNum} of {totalPages} 
          </span>
          {/* Next page button */}
          <button onClick={goToNextPage} disabled={currentPageNum >= totalPages}>
            Next
          </button>
        </div>

        <div className="zoom-controls">
          {/* Zoom out button */}
          <button onClick={zoomOut} disabled={zoomLevel <= 0.5}> 
            Zoom Out
          </button>
          <span className="zoom-info">{Math.round(zoomLevel * 100)}%</span> 
          {/* Zoom in button */}
          <button onClick={zoomIn} disabled={zoomLevel >= 3.0}>
            Zoom In
          </button>
          {/* Reset zoom button */}
          <button onClick={resetZoom}>
            Reset
          </button>
        </div>

        <div className="highlight-info">
          {/* Highlights count display */}
          <span>{pdfHighlights.length} highlight{pdfHighlights.length !== 1 ? 's' : ''}</span>
        </div>
      </div>

      {/* PDF Document */}
      <div className="pdf-container">
        {pdfFile && (
          <div className="pdf-page-wrapper">
            <Document
              file={pdfFile}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={onDocumentLoadError}
              loading={<div className="pdf-loading">Loading page...</div>}
            >
             
              <div className="pdf-page-container" data-page-number={currentPageNum}>
                
                <Page
                  pageNumber={currentPageNum} 
                  scale={zoomLevel} 
                  onMouseUp={handleTextSelection} 
                  renderTextLayer={true} 
                  renderAnnotationLayer={false} 
                />
              
                {renderHighlights()}
              </div>
            </Document>
          </div>
        )}
      </div>

     
      {showNoteDlg && ( 
        <div className="note-dialog-overlay">
          <div className="note-dialog">
            <h3>Add Highlight</h3> 
            <div className="selected-text">
              <strong>Selected text:</strong> 
              <p>"{selectedTextData?.text}"</p> 
            </div>
            <div className="note-input">
              <label htmlFor="note">Add a note (optional):</label> 
              <textarea
                id="note"
                value={noteContent} 
                onChange={(e) => {
                  // console.log('Note content updated:', e.target.value);
                  setNoteContent(e.target.value); 
                }}
                placeholder="Add your note here..."
                rows={3}
              />
            </div>
            <div className="dialog-actions">
              {/* Cancel button */}
              <button onClick={() => {
                console.log('Note dialog cancelled by user');
                setShowNoteDlg(false); 
                setSelectedTextData(null);
                setNoteContent(''); 
              }}>
                Cancel
              </button>
              {/* Save highlight button */}
              <button onClick={saveHighlight} className="save-btn">
                Save Highlight
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error toast notification */}
      {errorMsg && ( 
        <div className="error-toast">
          {errorMsg} 
          <button onClick={() => {
            console.log('Error toast dismissed'); 
            setErrorMsg(null); 
          }}>×</button>
        </div>
      )}
    </div>
  );
};

export default PDFViewer;
