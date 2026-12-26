import { useCallback, useEffect, useState } from 'react'
import * as serviceWorkerRegistration from '../serviceWorkerRegistration'

export const useServiceWorker = () => {
    const [waitingWorker, setWaitingWorker] = useState(null)
    const [showReload, setShowReload] = useState(false)
    const [showReloaded, setShowReloaded] = useState(false)

    const onSWUpdate = useCallback((registration) => {
        setShowReload(true)
        setWaitingWorker(registration.waiting)
    }, [])

    const reloadPage = useCallback(() => {
        setShowReload(false)
        setShowReloaded(true)
        serviceWorkerRegistration.switchToWorker(waitingWorker)
    }, [waitingWorker])

    useEffect(() => {
        serviceWorkerRegistration.register({
            onUpdate: onSWUpdate
        })
    }, [onSWUpdate])

    return { showReload, showReloaded, waitingWorker, reloadPage }
}