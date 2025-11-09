import { useState, useRef, useEffect } from 'react'
import * as tf from '@tensorflow/tfjs'
import styles from './ARDemoPage.module.css'

interface Prediction {
  className: string
  probability: number
}

const ARDemoPage = () => {
  const [model, setModel] = useState<tf.LayersModel | null>(null)
  const [isDetecting, setIsDetecting] = useState(false)
  const [cameraActive, setCameraActive] = useState(false)
  const [threshold, setThreshold] = useState(0.7)
  const [predictions, setPredictions] = useState<Prediction[]>([])
  const [stats, setStats] = useState({ fps: 0, detections: 0, inferenceTime: 0 })
  const [showAROverlay, setShowAROverlay] = useState(false)
  
  const videoRef = useRef<HTMLVideoElement>(null)
  const animationRef = useRef<number>()
  const lastTimeRef = useRef<number>(0)
  const detectionCountRef = useRef<number>(0)

  const classNames = ['box1', 'box2']

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setCameraActive(true)
      }
    } catch (err) {
      console.error('Error accessing camera:', err)
      alert('Không thể truy cập camera')
    }
  }

  const loadModel = async () => {
    try {
      const loadedModel = await tf.loadLayersModel('/model/model.json')
      setModel(loadedModel)
      alert('✅ Model đã được load thành công!')
    } catch (err) {
      console.error('Error loading model:', err)
      alert('❌ Không thể load model. Kiểm tra file model.json')
    }
  }

  const preprocessImage = (video: HTMLVideoElement) => {
    return tf.tidy(() => {
      const img = tf.browser.fromPixels(video)
      const resized = tf.image.resizeBilinear(img, [224, 224])
      const normalized = resized.div(255.0)
      return normalized.expandDims(0)
    })
  }

  const detect = async () => {
    if (!model || !videoRef.current || !isDetecting) return

    const startTime = performance.now()
    
    try {
      const tensor = preprocessImage(videoRef.current)
      const prediction = await model.predict(tensor) as tf.Tensor
      const scores = await prediction.data()
      tensor.dispose()
      prediction.dispose()

      const preds: Prediction[] = classNames.map((name, idx) => ({
        className: name,
        probability: scores[idx]
      }))

      setPredictions(preds)

      // Check if Box1 detected with high confidence
      const box1Pred = preds.find(p => p.className === 'box1')
      if (box1Pred && box1Pred.probability > threshold) {
        setShowAROverlay(true)
        detectionCountRef.current++
      } else {
        setShowAROverlay(false)
      }

      const inferenceTime = performance.now() - startTime
      const currentTime = performance.now()
      const fps = lastTimeRef.current 
        ? Math.round(1000 / (currentTime - lastTimeRef.current))
        : 0
      lastTimeRef.current = currentTime

      setStats({
        fps,
        detections: detectionCountRef.current,
        inferenceTime: Math.round(inferenceTime)
      })

    } catch (err) {
      console.error('Detection error:', err)
    }

    animationRef.current = requestAnimationFrame(detect)
  }

  const startDetection = () => {
    if (!model) {
      alert('⚠️ Vui lòng load model trước!')
      return
    }
    if (!cameraActive) {
      alert('⚠️ Vui lòng bật camera trước!')
      return
    }
    setIsDetecting(true)
    detect()
  }

  const stopDetection = () => {
    setIsDetecting(false)
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
    }
  }

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream
        stream.getTracks().forEach(track => track.stop())
      }
    }
  }, [])

  return (
    <div className={styles.body}>
      <div className={styles.container}>
        <h1>🎯 AR Object Recognition Demo</h1>
        <p className={styles.subtitle}>Nhận diện object realtime với TensorFlow.js</p>

        <div className={styles.controls}>
          <button onClick={startCamera} disabled={cameraActive}>
            📹 Bật Camera
          </button>
          <button onClick={loadModel} disabled={!!model}>
            🧠 Load Model
          </button>
          <button onClick={startDetection} disabled={isDetecting || !model || !cameraActive}>
            ▶️ Bắt đầu nhận diện
          </button>
          <button onClick={stopDetection} disabled={!isDetecting}>
            ⏸️ Dừng
          </button>
          <div className={styles.status}>
            <span className={`${styles.statusDot} ${cameraActive && model ? styles.active : ''}`}></span>
            <span>{cameraActive && model ? 'Sẵn sàng' : 'Chưa sẵn sàng'}</span>
          </div>
        </div>

        <div className={styles.settings}>
          <label>
            🎚️ Ngưỡng tin cậy:
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.05" 
              value={threshold}
              onChange={(e) => setThreshold(parseFloat(e.target.value))}
            />
            <input 
              type="number" 
              min="0" 
              max="1" 
              step="0.05" 
              value={threshold}
              onChange={(e) => setThreshold(parseFloat(e.target.value))}
            />
          </label>
        </div>

        <div className={styles.cameraSection}>
          <div className={styles.videoContainer}>
            <video ref={videoRef} autoPlay playsInline></video>
            {showAROverlay && (
              <div className={`${styles.arOverlay} ${styles.show}`}>
                <h3>🎁 Phát hiện Box1!</h3>
                <img src="/uploads/box2_sample.png" alt="AR Content" onError={(e) => e.currentTarget.style.display = 'none'} />
                <p>Hiển thị nội dung thay thế</p>
              </div>
            )}
          </div>

          <div className={styles.resultPanel}>
            <h3>📊 Kết quả nhận diện</h3>
            <div>
              {predictions.map(pred => (
                <div 
                  key={pred.className}
                  className={`${styles.predictionItem} ${pred.probability > threshold ? styles.active : ''}`}
                >
                  <span className={styles.predictionLabel}>{pred.className}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div className={styles.progressBar}>
                      <div 
                        className={styles.progressFill} 
                        style={{ width: `${pred.probability * 100}%` }}
                      ></div>
                    </div>
                    <span className={styles.predictionConfidence}>
                      {Math.round(pred.probability * 100)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.stats}>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{stats.fps}</div>
                <div className={styles.statLabel}>FPS</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{stats.detections}</div>
                <div className={styles.statLabel}>Phát hiện</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{stats.inferenceTime}ms</div>
                <div className={styles.statLabel}>Thời gian xử lý</div>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.instructions}>
          <strong>💡 Hướng dẫn sử dụng:</strong>
          <ol>
            <li>Nhấn "Bật Camera" để kích hoạt webcam</li>
            <li>Nhấn "Load Model" để tải model AI đã train</li>
            <li>Nhấn "Bắt đầu nhận diện" để start nhận diện realtime</li>
            <li>Đưa object (box1 hoặc box2) vào camera để test</li>
            <li>Khi phát hiện Box1 với độ tin cậy cao, sẽ hiện overlay AR</li>
          </ol>
        </div>
      </div>
    </div>
  )
}

export default ARDemoPage
