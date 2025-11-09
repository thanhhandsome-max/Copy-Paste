import { useState, useRef, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import './ScanPage.css'

interface Landmark {
  id: number
  name: string
  description?: string
  history?: string
  address?: string
  hours?: string
  price?: string
  image_url: string
  training_images?: string[]
  folder_name?: string
  video_url?: string
}

const ScanPage = () => {
  const [landmarks, setLandmarks] = useState<Landmark[]>([])
  const [loading, setLoading] = useState(true)
  const [scanning, setScanning] = useState(false)
  const [currentLandmark, setCurrentLandmark] = useState<Landmark | null>(null)
  const [status, setStatus] = useState('Starting camera...')
  const [robotMessage, setRobotMessage] = useState('Xin chào! Hãy chĩa camera vào địa danh nhé! 👋')
  const [showRobot, setShowRobot] = useState(true)
  const [isPlaying, setIsPlaying] = useState(false)
  const [showChat, setShowChat] = useState(false)
  const [chatMessages, setChatMessages] = useState<Array<{text: string, isUser: boolean}>>([])
  const [chatInput, setChatInput] = useState('')
  
  const videoRef = useRef<HTMLVideoElement>(null)
  const introVideoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const landmarkImagesRef = useRef<{ [key: number]: HTMLImageElement[] }>({})
  const lastScanTimeRef = useRef(0)
  const stableFramesRef = useRef(0)
  const lastBestMatchRef = useRef<Landmark | null>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadLandmarks()
  }, [])

  const loadLandmarks = async () => {
    try {
      console.log('Loading landmarks from API...')
      const response = await axios.get('http://localhost:3000/api/landmarks')
      console.log('API Response:', response.data)
      if (response.data.success) {
        const landmarksList = response.data.landmarks || []
        console.log('Landmarks loaded:', landmarksList.length)
        setLandmarks(landmarksList)
        await loadLandmarkImages(landmarksList)
        setLoading(false)
        if (landmarksList.length === 0) {
          setStatus('No landmarks found.')
        } else {
          setStatus(`Loaded ${landmarksList.length} landmarks`)
        }
      }
    } catch (error) {
      console.error('Error loading landmarks:', error)
      setStatus('Error: ' + (error as Error).message)
      setLoading(false)
    }
  }

  const loadLandmarkImages = async (landmarksList: Landmark[]) => {
    const images: { [key: number]: HTMLImageElement[] } = {}
    
    for (const landmark of landmarksList) {
      images[landmark.id] = []
      
      if (landmark.training_images && landmark.training_images.length > 0) {
        for (const imgUrl of landmark.training_images) {
          try {
            const img = await loadImage(imgUrl)
            images[landmark.id].push(img)
          } catch (e) {
            console.error('Failed to load:', imgUrl)
          }
        }
      } else if (landmark.image_url) {
        try {
          const img = await loadImage(landmark.image_url)
          images[landmark.id].push(img)
        } catch (e) {
          console.error('Failed to load:', landmark.image_url)
        }
      }
    }
    
    landmarkImagesRef.current = images
  }

  const loadImage = (src: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => resolve(img)
      img.onerror = reject
      img.src = src
    })
  }

  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false
        })
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.onloadedmetadata = () => {
            if (canvasRef.current && videoRef.current) {
              canvasRef.current.width = videoRef.current.videoWidth
              canvasRef.current.height = videoRef.current.videoHeight
            }
            setStatus('Point camera at landmark')
            setScanning(true)
          }
        }
      } catch (error) {
        setStatus('Camera error: ' + (error as Error).message)
      }
    }

    if (!loading) {
      startCamera()
    }

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream
        stream.getTracks().forEach(track => track.stop())
      }
    }
  }, [loading])

  const detectLandmark = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !scanning) return

    const canvas = canvasRef.current
    const video = videoRef.current
    const ctx = canvas.getContext('2d')
    
    if (!ctx || video.readyState !== video.HAVE_ENOUGH_DATA) return

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    
    const now = Date.now()
    if (now - lastScanTimeRef.current < 500) return
    lastScanTimeRef.current = now

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    
    let bestMatch: Landmark | null = null
    let bestScore = 0

    for (const landmark of landmarks) {
      const trainingImages = landmarkImagesRef.current[landmark.id]
      if (!trainingImages || trainingImages.length === 0) continue

      let totalScore = 0
      for (const img of trainingImages) {
        const score = compareImages(imageData, img)
        totalScore += score
      }
      
      const avgScore = totalScore / trainingImages.length
      if (avgScore > bestScore) {
        bestScore = avgScore
        bestMatch = landmark
      }
    }

    // Higher threshold to avoid false positives (face detection)
    const threshold = 0.68
    if (bestScore > threshold && bestMatch) {
      if (lastBestMatchRef.current && lastBestMatchRef.current.id === bestMatch.id) {
        stableFramesRef.current++
      } else {
        stableFramesRef.current = 1
        lastBestMatchRef.current = bestMatch
      }
      
      // Show matching score for debugging
      console.log(`Match: ${bestMatch.name} - Score: ${bestScore.toFixed(3)}`)
      setStatus(`Matching: ${bestMatch.name} (${(bestScore * 100).toFixed(0)}%)`)
    } else {
      stableFramesRef.current = 0
      lastBestMatchRef.current = null
      
      // Show best score even if below threshold
      if (bestMatch && bestScore > 0.5) {
        setStatus(`Scanning... Best: ${bestMatch.name} ${(bestScore * 100).toFixed(0)}%`)
      } else {
        setStatus('Point camera at landmark')
      }
    }

    // Require more stable frames to confirm detection
    if (stableFramesRef.current >= 3 && bestMatch) {
      stableFramesRef.current = 0
      lastBestMatchRef.current = null
      setCurrentLandmark(bestMatch)
      setIsPlaying(true)
      setRobotMessage(`🎉 Tìm thấy: ${bestMatch.name}! Đang phát video giới thiệu...`)
      setStatus('Detected: ' + bestMatch.name)
      
      // Play intro video
      if (introVideoRef.current) {
        introVideoRef.current.play()
      }
    }
  }, [scanning, landmarks])

  useEffect(() => {
    let animationId: number
    
    const loop = () => {
      detectLandmark()
      animationId = requestAnimationFrame(loop)
    }
    
    if (scanning && !isPlaying) {
      loop()
    }
    
    return () => {
      if (animationId) cancelAnimationFrame(animationId)
    }
  }, [scanning, detectLandmark, isPlaying])

  const compareImages = (videoData: ImageData, landmarkImg: HTMLImageElement): number => {
    const size = 128  // Increased from 64 for better accuracy
    const tempCanvas = document.createElement('canvas')
    const tempCtx = tempCanvas.getContext('2d')!
    tempCanvas.width = size
    tempCanvas.height = size
    
    tempCtx.drawImage(landmarkImg, 0, 0, size, size)
    const landmarkData = tempCtx.getImageData(0, 0, size, size)
    
    const videoCanvas = document.createElement('canvas')
    const videoCtx = videoCanvas.getContext('2d')!
    videoCanvas.width = size
    videoCanvas.height = size
    const srcCanvas = document.createElement('canvas')
    srcCanvas.width = videoData.width
    srcCanvas.height = videoData.height
    srcCanvas.getContext('2d')!.putImageData(videoData, 0, 0)
    videoCtx.drawImage(srcCanvas, 0, 0, size, size)
    const resizedVideoData = videoCtx.getImageData(0, 0, size, size)
    
    // Calculate histogram similarity (more robust)
    const hist1 = calculateHistogram(resizedVideoData)
    const hist2 = calculateHistogram(landmarkData)
    const histSimilarity = compareHistograms(hist1, hist2)
    
    // Calculate edge similarity
    const edges1 = detectEdges(resizedVideoData, size)
    const edges2 = detectEdges(landmarkData, size)
    const edgeSimilarity = compareEdges(edges1, edges2)
    
    // Calculate color histogram (RGB channels separately)
    const colorSim = compareColorHistograms(resizedVideoData, landmarkData)
    
    // Weighted combination - more emphasis on color and histogram
    return histSimilarity * 0.4 + edgeSimilarity * 0.3 + colorSim * 0.3
  }

  const compareColorHistograms = (img1: ImageData, img2: ImageData): number => {
    const bins = 32
    const histR1 = new Array(bins).fill(0)
    const histG1 = new Array(bins).fill(0)
    const histB1 = new Array(bins).fill(0)
    const histR2 = new Array(bins).fill(0)
    const histG2 = new Array(bins).fill(0)
    const histB2 = new Array(bins).fill(0)
    
    for (let i = 0; i < img1.data.length; i += 4) {
      const binR = Math.floor((img1.data[i] / 256) * bins)
      const binG = Math.floor((img1.data[i + 1] / 256) * bins)
      const binB = Math.floor((img1.data[i + 2] / 256) * bins)
      histR1[binR]++
      histG1[binG]++
      histB1[binB]++
    }
    
    for (let i = 0; i < img2.data.length; i += 4) {
      const binR = Math.floor((img2.data[i] / 256) * bins)
      const binG = Math.floor((img2.data[i + 1] / 256) * bins)
      const binB = Math.floor((img2.data[i + 2] / 256) * bins)
      histR2[binR]++
      histG2[binG]++
      histB2[binB]++
    }
    
    const simR = compareHistArrays(histR1, histR2)
    const simG = compareHistArrays(histG1, histG2)
    const simB = compareHistArrays(histB1, histB2)
    
    return (simR + simG + simB) / 3
  }

  const compareHistArrays = (h1: number[], h2: number[]): number => {
    let intersection = 0
    let sum1 = 0
    let sum2 = 0
    for (let i = 0; i < h1.length; i++) {
      intersection += Math.min(h1[i], h2[i])
      sum1 += h1[i]
      sum2 += h2[i]
    }
    return intersection / Math.max(sum1, sum2)
  }

  const calculateHistogram = (imageData: ImageData): number[] => {
    const hist = new Array(256).fill(0)
    for (let i = 0; i < imageData.data.length; i += 4) {
      const r = imageData.data[i]
      const g = imageData.data[i + 1]
      const b = imageData.data[i + 2]
      const gray = Math.floor(0.299 * r + 0.587 * g + 0.114 * b)
      hist[gray]++
    }
    return hist
  }

  const compareHistograms = (hist1: number[], hist2: number[]): number => {
    let intersection = 0
    let sum1 = 0
    let sum2 = 0
    for (let i = 0; i < 256; i++) {
      intersection += Math.min(hist1[i], hist2[i])
      sum1 += hist1[i]
      sum2 += hist2[i]
    }
    return intersection / Math.max(sum1, sum2)
  }

  const detectEdges = (imageData: ImageData, size: number): number[] => {
    const edges: number[] = []
    const data = imageData.data
    
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const idx_left = (y * size + (x - 1)) * 4
        const idx_right = (y * size + (x + 1)) * 4
        const idx_up = ((y - 1) * size + x) * 4
        const idx_down = ((y + 1) * size + x) * 4
        
        const gray_left = Math.floor(0.299 * data[idx_left] + 0.587 * data[idx_left + 1] + 0.114 * data[idx_left + 2])
        const gray_right = Math.floor(0.299 * data[idx_right] + 0.587 * data[idx_right + 1] + 0.114 * data[idx_right + 2])
        const gray_up = Math.floor(0.299 * data[idx_up] + 0.587 * data[idx_up + 1] + 0.114 * data[idx_up + 2])
        const gray_down = Math.floor(0.299 * data[idx_down] + 0.587 * data[idx_down + 1] + 0.114 * data[idx_down + 2])
        
        const gx = gray_right - gray_left
        const gy = gray_down - gray_up
        const magnitude = Math.sqrt(gx * gx + gy * gy)
        
        edges.push(magnitude)
      }
    }
    return edges
  }

  const compareEdges = (edges1: number[], edges2: number[]): number => {
    let totalDiff = 0
    const len = Math.min(edges1.length, edges2.length)
    for (let i = 0; i < len; i++) {
      totalDiff += Math.abs(edges1[i] - edges2[i])
    }
    const avgDiff = totalDiff / len
    return 1 / (1 + avgDiff / 100)
  }

  const handleSendMessage = () => {
    if (!chatInput.trim() || !currentLandmark) return
    
    // Add user message
    const userMsg = { text: chatInput, isUser: true }
    setChatMessages(prev => [...prev, userMsg])
    
    // Generate AI response based on landmark info
    const response = generateAIResponse(chatInput, currentLandmark)
    const aiMsg = { text: response, isUser: false }
    
    setTimeout(() => {
      setChatMessages(prev => [...prev, aiMsg])
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, 500)
    
    setChatInput('')
  }

  const generateAIResponse = (question: string, landmark: Landmark): string => {
    const q = question.toLowerCase()
    
    if (q.includes('tên') || q.includes('đây là') || q.includes('gì')) {
      return `Đây là ${landmark.name}! ${landmark.description || ''}`
    }
    if (q.includes('lịch sử') || q.includes('nguồn gốc')) {
      return landmark.history || `${landmark.name} có lịch sử lâu đời và là một di tích quan trọng.`
    }
    if (q.includes('địa chỉ') || q.includes('ở đâu') || q.includes('vị trí')) {
      return landmark.address || `Địa chỉ của ${landmark.name} hiện chưa được cập nhật.`
    }
    if (q.includes('giờ') || q.includes('mở cửa') || q.includes('đóng cửa')) {
      return landmark.hours || `Giờ mở cửa của ${landmark.name} hiện chưa được cập nhật.`
    }
    if (q.includes('giá') || q.includes('vé') || q.includes('phí')) {
      return landmark.price || `Thông tin giá vé của ${landmark.name} hiện chưa được cập nhật.`
    }
    if (q.includes('video') || q.includes('xem')) {
      return `Bạn có thể xem video giới thiệu về ${landmark.name} bằng cách nhấn nút "Xem video giới thiệu" bên dưới!`
    }
    
    // Default response
    return `${landmark.name} là một địa danh nổi tiếng! ${landmark.description || 'Bạn có thể hỏi tôi về lịch sử, địa chỉ, giờ mở cửa, hoặc giá vé.'}`
  }

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  const handleCloseVideo = () => {
    setIsPlaying(false)
    setCurrentLandmark(null)
    setRobotMessage('Tìm kiếm địa danh khác nhé! 🔍')
    setStatus('Point camera at landmark')
    
    if (introVideoRef.current) {
      introVideoRef.current.pause()
      introVideoRef.current.currentTime = 0
    }
  }

  const handleVideoEnd = () => {
    setRobotMessage('Video đã kết thúc! Bạn có muốn xem lại không? 🤔')
  }

  return (
    <div className="ar-scanner">
      {/* Camera Background */}
      <div className="camera-view">
        <video ref={videoRef} autoPlay playsInline className="camera-feed" />
        <canvas ref={canvasRef} style={{ display: 'none' }} />
        
        {/* Scanning Overlay */}
        {!isPlaying && (
          <div className="scan-overlay">
            <div className="scan-frame"></div>
            <div className="scan-line"></div>
            <p className="scan-hint">Chĩa camera vào địa danh để quét</p>
          </div>
        )}

        {/* Video Player Overlay */}
        {isPlaying && currentLandmark && (
          <div className="video-overlay">
            <div className="video-container-intro">
              <button className="close-video" onClick={handleCloseVideo}>✕</button>
              <video 
                ref={introVideoRef}
                className="intro-video"
                controls
                onEnded={handleVideoEnd}
                poster={currentLandmark.image_url}
              >
                <source src={currentLandmark.video_url || currentLandmark.image_url} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
              
              <div className="video-info">
                <h2>{currentLandmark.name}</h2>
                {currentLandmark.description && <p>{currentLandmark.description}</p>}
              </div>
            </div>
          </div>
        )}

        {/* Top Bar */}
        <div className="top-bar">
          <Link to="/" className="back-btn">← Thoát</Link>
          <div className="status-badge">{status}</div>
        </div>
      </div>

      {/* Cute Robot Chat Box - Bottom Left */}
      {showRobot && (
        <div className="robot-chat">
          <div className="robot-avatar">
            <div className="robot-face">
              <div className="robot-eyes">
                <div className="eye left"></div>
                <div className="eye right"></div>
              </div>
              <div className="robot-mouth"></div>
              <div className="robot-antenna"></div>
            </div>
          </div>
          
          <div className="chat-bubble">
            <p>{robotMessage}</p>
            <div className="bubble-tail"></div>
          </div>
          
          <button className="minimize-robot" onClick={() => setShowRobot(false)}>−</button>
        </div>
      )}

      {/* Minimized Robot Button */}
      {!showRobot && (
        <button className="show-robot" onClick={() => setShowRobot(true)}>
          🤖
        </button>
      )}

      {/* Bottom Control Bar */}
      <div className="bottom-controls">
        <div className="landmarks-count">
          📍 {landmarks.length} địa danh
        </div>
        
        {currentLandmark && !isPlaying && (
          <div className="detected-info">
            <img src={currentLandmark.image_url} alt={currentLandmark.name} />
            <span>{currentLandmark.name}</span>
          </div>
        )}
      </div>

      {/* Result Box - Right Side */}
      {currentLandmark && !isPlaying && (
        <div className="result-box">
          <div className="result-header">
            <h3>🎯 Kết quả quét</h3>
            <button className="close-result" onClick={handleCloseVideo}>✕</button>
          </div>
          
          <div className="result-content">
            <img src={currentLandmark.image_url} alt={currentLandmark.name} className="result-image" />
            
            <h2>{currentLandmark.name}</h2>
            
            {currentLandmark.description && (
              <div className="result-item">
                <strong>📝 Mô tả:</strong>
                <p>{currentLandmark.description}</p>
              </div>
            )}
            
            {currentLandmark.history && (
              <div className="result-item">
                <strong>📜 Lịch sử:</strong>
                <p>{currentLandmark.history}</p>
              </div>
            )}
            
            {currentLandmark.address && (
              <div className="result-item">
                <strong>📍 Địa chỉ:</strong>
                <p>{currentLandmark.address}</p>
              </div>
            )}
            
            {currentLandmark.hours && (
              <div className="result-item">
                <strong>🕐 Giờ mở cửa:</strong>
                <p>{currentLandmark.hours}</p>
              </div>
            )}
            
            {currentLandmark.price && (
              <div className="result-item">
                <strong>💵 Giá vé:</strong>
                <p>{currentLandmark.price}</p>
              </div>
            )}
            
            <button className="watch-video-btn" onClick={() => {
              setIsPlaying(true)
              if (introVideoRef.current) {
                introVideoRef.current.play()
              }
            }}>
              🎬 Xem video giới thiệu
            </button>

            <button className="chat-toggle-btn" onClick={() => setShowChat(!showChat)}>
              💬 {showChat ? 'Đóng Chat AI' : 'Hỏi đáp về địa danh'}
            </button>
          </div>
        </div>
      )}

      {/* AI Chatbox */}
      {currentLandmark && !isPlaying && showChat && (
        <div className="ai-chatbox">
          <div className="chat-header">
            <h3>🤖 Trợ lý AI - {currentLandmark.name}</h3>
            <button className="close-chat" onClick={() => setShowChat(false)}>✕</button>
          </div>
          
          <div className="chat-messages">
            {chatMessages.length === 0 && (
              <div className="chat-message ai-message">
                <p>Xin chào! Tôi có thể giúp bạn tìm hiểu về {currentLandmark.name}. Hãy hỏi tôi bất cứ điều gì!</p>
              </div>
            )}
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`chat-message ${msg.isUser ? 'user-message' : 'ai-message'}`}>
                <p>{msg.text}</p>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <div className="chat-input-container">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Hỏi về lịch sử, địa chỉ, giá vé..."
              className="chat-input"
            />
            <button onClick={handleSendMessage} className="send-btn">
              ➤
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default ScanPage
