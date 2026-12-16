import { useData } from '@/app/providers'
import { Activity } from 'lucide-react'
import PlatformIcon from '@/components/ui/PlatformIcon'
import AgentDashboard from './component/AgentDashboard'
import ClusterControllersDashboard from './component/ClusterControllersDashboard'
import MicroservicesDashboard from './component/MicroservicesDashboard'
import SystemMicroservicesDashboard from './component/SystemMicroservicesDashboard'
import { StatusType } from "@/lib/constants/Enums/StatusColor"

/** Share of running items as "NN%", or "–" when there is nothing yet. */
export function overallHealth (running, total) {
  if (!total) return '–'
  return `${Math.round((running / total) * 100)}%`
}

const Dashboard = () => {
  const { data, loading } = useData()

  // Calculate key metrics
  const agentData = Object.values(data?.reducedAgents?.byName || [])
  const allMicroservices = data?.applications?.flatMap(app => app.microservices || []) || []
  const systemMicroservices = data?.systemApplications?.flatMap(app => app.microservices || []) || []

  const totalAgents = agentData.length
  const runningAgents = agentData.filter(agent => agent.daemonStatus === StatusType.RUNNING).length
  const totalMicroservices = allMicroservices.length
  const runningMicroservices = allMicroservices.filter(msvc => msvc.status?.status?.toUpperCase() === StatusType.RUNNING).length
  const totalSystemMicroservices = systemMicroservices.length
  const runningSystemMicroservices = systemMicroservices.filter(msvc => msvc.status?.status?.toUpperCase() === StatusType.RUNNING).length
  const clusterControllers = data?.clusterControllers
  const showClusterControllers = clusterControllers !== null
  const activeClusterControllers = showClusterControllers
    ? clusterControllers.filter(controller => controller.isActive).length
    : 0

  const baseMetrics = [
    {
      title: 'Edgelets',
      value: totalAgents,
      running: runningAgents,
      icon: <PlatformIcon name='edgelet-node' size={24} />
    },
    {
      title: 'Microservices',
      value: totalMicroservices,
      running: runningMicroservices,
      icon: <PlatformIcon name='microservice' size={24} />
    },
    {
      title: 'System microservices',
      value: totalSystemMicroservices,
      running: runningSystemMicroservices,
      icon: <PlatformIcon name='system-microservice' size={24} />
    },
    {
      title: 'Overall health',
      value: overallHealth(
        runningAgents + runningMicroservices + runningSystemMicroservices,
        totalAgents + totalMicroservices + totalSystemMicroservices
      ),
      running: null,
      icon: <Activity size={20} strokeWidth={1.5} />
    }
  ]

  const metrics = showClusterControllers
    ? [{
        title: 'Cluster controllers',
        value: clusterControllers.length,
        running: activeClusterControllers,
        icon: <PlatformIcon name='controller' size={24} />
      }, ...baseMetrics]
    : baseMetrics

  return (
    <div className='min-h-full bg-ds-bg text-ds-text'>
      <div className='sticky top-0 z-10 border-b border-ds-border bg-ds-bg/90 backdrop-blur-sm'>
        <div className='flex flex-wrap items-end justify-between gap-4 px-4 py-6 sm:px-6 lg:px-8'>
          <div>
            <h1 className='text-2xl font-semibold leading-8 text-ds-text'>Overview</h1>
            <p className='mt-1 text-sm text-ds-text-muted'>Live view of Edgelets, microservices and platform health</p>
          </div>
          <div className='text-right'>
            <div className='text-xs text-ds-text-muted'>Last updated</div>
            <div className='font-mono text-sm text-ds-text'>{new Date().toLocaleTimeString()}</div>
          </div>
        </div>
      </div>

      <div className='px-4 py-6 sm:px-6 lg:px-8'>
        <div className='mb-8 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-4'>
          {metrics.map((metric) => (
            <div key={metric.title} className='rounded-ds-lg border border-ds-border bg-ds-surface p-5'>
              <div className='flex items-start justify-between gap-3'>
                <p className='text-sm font-medium leading-5 text-ds-text-muted'>{metric.title}</p>
                <span className='flex size-10 shrink-0 items-center justify-center rounded-ds-md border border-ds-border bg-ds-surface-raised text-ds-accent' aria-hidden='true'>
                  {metric.icon}
                </span>
              </div>
              <p className='mt-2 text-3xl font-semibold leading-9 text-ds-text'>{metric.value}</p>
              <p className='mt-1 min-h-5 text-sm text-ds-text-muted'>
                {metric.running !== null ? `${metric.running} running` : ''}
              </p>
            </div>
          ))}
        </div>

        {/* Dashboard Cards */}
        <div className='space-y-8'>
          {showClusterControllers && (
            <ClusterControllersDashboard
              controllers={clusterControllers}
            />
          )}
          <AgentDashboard
            agentData={agentData}
            loading={loading}
          />
          <MicroservicesDashboard
            applications={data?.applications}
            reducedAgents={data?.reducedAgents}
            title='Microservice'
            loading={loading}
          />
          <SystemMicroservicesDashboard
            systemApplications={data?.systemApplications}
            reducedAgents={data?.reducedAgents}
            title='System Microservice'
            loading={loading}
          />
        </div>
      </div>
    </div>
  )
}

export default Dashboard
