namespace LanternVale.Systems
{
    /// <summary>
    /// Minimal key-inventory contract used by <see cref="Interaction.DoorInteractable"/>.
    /// Implement on the player (or an inventory component) to supply key checks
    /// without coupling doors to a concrete inventory class.
    /// </summary>
    public interface IKeyInventory
    {
        bool HasKey(string keyId);
    }
}
