import { X, Scale, ShoppingBag, Eye } from 'lucide-react';
import { Property } from '../types';

interface PropertyCompareProps {
  properties: Property[];
  onRemove: (id: string) => void;
  onClose: () => void;
  onBuyNow: (property: Property) => void;
  onViewDetails: (property: Property) => void;
}

export default function PropertyCompare({
  properties,
  onRemove,
  onClose,
  onBuyNow,
  onViewDetails,
}: PropertyCompareProps) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#0A0A0A] border border-[#D4AF37]/30 rounded-lg max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col font-sans">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-[#121212]">
          <div className="flex items-center space-x-2">
            <Scale className="h-5 w-5 text-[#D4AF37]" />
            <h3 className="font-sans font-bold text-white text-lg uppercase tracking-wider">Property Comparison Tool</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1 rounded-full hover:bg-gray-900 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-x-auto flex-grow">
          {properties.length === 0 ? (
            <div className="text-center py-12">
              <Scale className="h-12 w-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-sm">No properties selected for comparison.</p>
              <p className="text-xs text-gray-500 mt-1">Browse properties and click the compare icon to add them here.</p>
              <button
                onClick={onClose}
                className="mt-6 border border-[#D4AF37] text-[#D4AF37] px-5 py-2 text-xs font-semibold rounded hover:bg-[#D4AF37] hover:text-black transition-all cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          ) : (
            <div className="min-w-[600px]">
              <table className="w-full text-left text-sm text-gray-300 border-collapse">
                <thead>
                  <tr className="border-b border-gray-850">
                    <th className="py-4 px-4 font-semibold text-gray-400 w-1/4">Feature</th>
                    {properties.map((prop) => (
                      <th key={prop.id} className="py-4 px-4 font-bold text-white relative w-1/4">
                        <button
                          onClick={() => onRemove(prop.id)}
                          className="absolute top-2 right-2 text-gray-500 hover:text-red-400 p-1 rounded hover:bg-black/50 cursor-pointer"
                          title="Remove from comparison"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                        <div className="aspect-video w-full rounded overflow-hidden mb-3 border border-gray-800">
                          <img
                            src={prop.images[0]}
                            alt={prop.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="text-sm font-bold truncate pr-6">{prop.title}</div>
                        <div className="text-xs text-[#D4AF37] font-semibold mt-1">
                          ₦{prop.price.toLocaleString('en-NG')}
                        </div>
                      </th>
                    ))}
                    {/* Empty placeholder column if < 3 */}
                    {properties.length < 3 &&
                      Array.from({ length: 3 - properties.length }).map((_, idx) => (
                        <th key={`empty-${idx}`} className="py-4 px-4 text-center text-gray-600 border border-dashed border-gray-850 bg-black/25">
                          <p className="text-xs">Add another property to compare</p>
                        </th>
                      ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-850">
                  <tr>
                    <td className="py-3 px-4 font-medium text-gray-400">Location</td>
                    {properties.map((prop) => (
                      <td key={prop.id} className="py-3 px-4 text-gray-300 text-xs">{prop.location}</td>
                    ))}
                    {properties.length < 3 && Array.from({ length: 3 - properties.length }).map((_, i) => <td key={i} className="bg-black/25"></td>)}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-gray-400">Property Type</td>
                    {properties.map((prop) => (
                      <td key={prop.id} className="py-3 px-4 text-xs font-semibold uppercase text-gray-300">{prop.property_type}</td>
                    ))}
                    {properties.length < 3 && Array.from({ length: 3 - properties.length }).map((_, i) => <td key={i} className="bg-black/25"></td>)}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-gray-400">Land Area</td>
                    {properties.map((prop) => (
                      <td key={prop.id} className="py-3 px-4 text-xs">{prop.specifications.area}</td>
                    ))}
                    {properties.length < 3 && Array.from({ length: 3 - properties.length }).map((_, i) => <td key={i} className="bg-black/25"></td>)}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-gray-400">Bedrooms / Bathrooms</td>
                    {properties.map((prop) => (
                      <td key={prop.id} className="py-3 px-4 text-xs">
                        {prop.specifications.bedrooms
                          ? `${prop.specifications.bedrooms} Beds / ${prop.specifications.bathrooms} Baths`
                          : 'N/A (Land Plot)'}
                      </td>
                    ))}
                    {properties.length < 3 && Array.from({ length: 3 - properties.length }).map((_, i) => <td key={i} className="bg-black/25"></td>)}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-gray-400">Key Facilities</td>
                    {properties.map((prop) => (
                      <td key={prop.id} className="py-3 px-4 text-xs">
                        <div className="flex flex-wrap gap-1">
                          {prop.facilities.slice(0, 4).map((f, idx) => (
                            <span key={idx} className="bg-gray-900 border border-gray-800 text-gray-400 px-1.5 py-0.5 rounded text-[9px]">
                              {f}
                            </span>
                          ))}
                          {prop.facilities.length > 4 && <span className="text-[9px] text-[#D4AF37] font-medium">+{prop.facilities.length - 4} more</span>}
                        </div>
                      </td>
                    ))}
                    {properties.length < 3 && Array.from({ length: 3 - properties.length }).map((_, i) => <td key={i} className="bg-black/25"></td>)}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-gray-400">Nearby Landmarks</td>
                    {properties.map((prop) => (
                      <td key={prop.id} className="py-3 px-4 text-xs text-gray-400">
                        <ul className="list-disc pl-4 space-y-0.5">
                          {prop.landmarks.map((l, idx) => (
                            <li key={idx} className="truncate max-w-[180px]">{l}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                    {properties.length < 3 && Array.from({ length: 3 - properties.length }).map((_, i) => <td key={i} className="bg-black/25"></td>)}
                  </tr>
                  <tr>
                    <td className="py-4 px-4 font-medium text-gray-400">Actions</td>
                    {properties.map((prop) => (
                      <td key={prop.id} className="py-4 px-4">
                        <div className="flex flex-col sm:flex-row gap-2">
                          <button
                            onClick={() => onViewDetails(prop)}
                            className="bg-gray-900 text-white border border-gray-800 text-xs px-3 py-1.5 rounded hover:bg-gray-800 flex items-center justify-center space-x-1 cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Details</span>
                          </button>
                          {prop.status === 'Available' ? (
                            <button
                              onClick={() => onBuyNow(prop)}
                              className="bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-black text-xs font-semibold px-3 py-1.5 rounded flex items-center justify-center space-x-1 cursor-pointer animate-pulse-subtle"
                            >
                              <ShoppingBag className="h-3.5 w-3.5" />
                              <span>Buy Now</span>
                            </button>
                          ) : (
                            <span className="bg-red-950/40 border border-red-900 text-red-400 text-center text-xs py-1.5 rounded px-3 select-none">
                              Sold Out
                            </span>
                          )}
                        </div>
                      </td>
                    ))}
                    {properties.length < 3 && Array.from({ length: 3 - properties.length }).map((_, i) => <td key={i} className="bg-black/25"></td>)}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
