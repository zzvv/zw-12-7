import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, FileText, AlertTriangle } from 'lucide-react'
import { useQuality } from '../context/QualityContext'
import moment from 'moment'
import axios from 'axios'

const API_BASE = '/api'

export default function InspectionDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [inspection, setInspection] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await axios.get(`${API_BASE}/inspections/${id}`)
        setInspection(res.data.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchDetail()
  }, [id])

  const conclusionStyle = (c) => {
    if (c === '合格') return 'bg-green-100 text-green-700'
    if (c === '不合格') return 'bg-red-100 text-red-700'
    return 'bg-yellow-100 text-yellow-700'
  }

  const itemResultStyle = (r) => {
    if (r === '合格') return 'text-green-600'
    if (r === '不合格') return 'text-red-600 font-semibold'
    return 'text-gray-400'
  }

  const handleCreateNCR = () => {
    navigate('/ncr/new', {
      state: {
        fromInspection: true,
        inspectionId: inspection._id,
        productName: inspection.productName,
        productCode: inspection.productCode,
        batchNo: inspection.batchNo,
        foundAt: inspection.type,
        inspector: inspection.inspector,
        problemDescription: inspection.items
          .filter(i => i.result === '不合格')
          .map(i => `【${i.name}】标准: ${i.standard}, 实测值: ${i.measuredValue}${i.unit || ''}`)
          .join('; ')
      }
    })
  }

  if (loading) {
    return <div className="text-center py-12 text-gray-400">加载中...</div>
  }

  if (!inspection) {
    return <div className="text-center py-12 text-gray-400">检验记录不存在</div>
  }

  const failedItems = inspection.items.filter(i => i.result === '不合格')

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"><ArrowLeft size={20} /></button>
        <h1 className="text-2xl font-bold">检验详情</h1>
      </div>

      {inspection.conclusion === '不合格' && (
        <div className="card bg-red-50 border-red-200 border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-red-500" size={24} />
              <div>
                <div className="font-semibold text-red-700">检验结论为不合格</div>
                <div className="text-sm text-red-600">检测到 {failedItems.length} 项不合格，请及时创建 NCR 不合格品报告</div>
              </div>
            </div>
            <button
              onClick={handleCreateNCR}
              className="btn-primary bg-red-600 hover:bg-red-700"
            >
              <FileText size={16} />
              创建 NCR 报告
            </button>
          </div>
        </div>
      )}

      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-700">基本信息</h3>
          <span className={`text-xs px-3 py-1 rounded-full ${conclusionStyle(inspection.conclusion)}`}>
            {inspection.conclusion}
          </span>
        </div>
        <div className="grid grid-cols-4 gap-4 text-sm">
          <div>
            <div className="text-gray-500">检验单号</div>
            <div className="font-mono">{inspection.inspectionNo}</div>
          </div>
          <div>
            <div className="text-gray-500">检验类型</div>
            <div>{inspection.type}</div>
          </div>
          <div>
            <div className="text-gray-500">产品名称</div>
            <div className="font-medium">{inspection.productName}</div>
          </div>
          <div>
            <div className="text-gray-500">产品编号</div>
            <div className="font-mono">{inspection.productCode}</div>
          </div>
          <div>
            <div className="text-gray-500">批次号</div>
            <div className="font-mono">{inspection.batchNo}</div>
          </div>
          <div>
            <div className="text-gray-500">供应商</div>
            <div>{inspection.supplier || '-'}</div>
          </div>
          <div>
            <div className="text-gray-500">数量</div>
            <div>{inspection.quantity}</div>
          </div>
          <div>
            <div className="text-gray-500">抽样数</div>
            <div>{inspection.sampleSize || '-'}</div>
          </div>
          <div>
            <div className="text-gray-500">检验员</div>
            <div>{inspection.inspector}</div>
          </div>
          <div>
            <div className="text-gray-500">检验日期</div>
            <div>{moment(inspection.inspectionDate).format('YYYY-MM-DD')}</div>
          </div>
        </div>
        {inspection.remarks && (
          <div>
            <div className="text-gray-500 text-sm mb-1">备注</div>
            <div className="text-sm bg-gray-50 p-3 rounded">{inspection.remarks}</div>
          </div>
        )}
      </div>

      <div className="card space-y-4">
        <h3 className="text-sm font-semibold text-gray-700">检验项目 ({inspection.items.length} 项)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left p-3 font-medium text-gray-600">项目名称</th>
                <th className="text-left p-3 font-medium text-gray-600">标准</th>
                <th className="text-left p-3 font-medium text-gray-600">检验方法</th>
                <th className="text-left p-3 font-medium text-gray-600">实测值</th>
                <th className="text-left p-3 font-medium text-gray-600">单位</th>
                <th className="text-left p-3 font-medium text-gray-600">结果</th>
                <th className="text-left p-3 font-medium text-gray-600">备注</th>
              </tr>
            </thead>
            <tbody>
              {inspection.items.map((item, idx) => (
                <tr key={idx} className="border-t border-gray-100">
                  <td className="p-3">{item.name}</td>
                  <td className="p-3 text-gray-600">{item.standard}</td>
                  <td className="p-3 text-gray-600">{item.method || '-'}</td>
                  <td className="p-3 font-mono">{item.measuredValue || '-'}</td>
                  <td className="p-3 text-gray-600">{item.unit || '-'}</td>
                  <td className={`p-3 ${itemResultStyle(item.result)}`}>{item.result}</td>
                  <td className="p-3 text-gray-500">{item.remark || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
