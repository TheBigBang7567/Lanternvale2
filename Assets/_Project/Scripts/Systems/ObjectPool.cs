using System.Collections.Generic;
using UnityEngine;

namespace LanternVale.Systems
{
    /// <summary>
    /// Simple generic object pool for frequently spawned objects (hit VFX,
    /// pickups, projectiles). Pre-instantiates <paramref name="poolSize"/>
    /// copies of <paramref name="prefab"/> and recycles them instead of
    /// allocating at runtime.
    /// </summary>
    public class ObjectPool : MonoBehaviour
    {
        [Tooltip("Prefab to pool.")]
        [SerializeField] private GameObject prefab;

        [Tooltip("Number of instances to pre-create.")]
        [SerializeField] private int poolSize = 20;

        private readonly Queue<GameObject> pool = new Queue<GameObject>();
        private readonly HashSet<GameObject> owned = new HashSet<GameObject>();
        private readonly HashSet<GameObject> available = new HashSet<GameObject>();

        private void Awake()
        {
            if (prefab == null)
            {
                return;
            }

            for (int i = 0; i < poolSize; i++)
            {
                var instance = Instantiate(prefab, transform);
                instance.SetActive(false);
                pool.Enqueue(instance);
                owned.Add(instance);
                available.Add(instance);
            }
        }

        /// <summary>Get an instance at the given position/rotation (activates it).</summary>
        public GameObject Get(Vector3 position, Quaternion rotation)
        {
            if (prefab == null)
            {
                return null;
            }

            GameObject instance = null;
            while (pool.Count > 0 && instance == null) instance = pool.Dequeue();
            if (instance == null) instance = Instantiate(prefab, transform);
            owned.Add(instance);
            available.Remove(instance);
            instance.transform.position = position;
            instance.transform.rotation = rotation;
            instance.SetActive(true);
            return instance;
        }

        /// <summary>Return an instance to the pool (deactivates it).</summary>
        public void Release(GameObject instance)
        {
            if (instance == null || !owned.Contains(instance) || !available.Add(instance))
            {
                return;
            }

            instance.SetActive(false);
            instance.transform.SetParent(transform, false);
            pool.Enqueue(instance);
        }
    }
}
