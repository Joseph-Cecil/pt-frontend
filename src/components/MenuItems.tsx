import { MenuItem } from "@/types"
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"
import { Button } from "./ui/button"
import { Plus, ShoppingCart, Check, Minus } from "lucide-react"
import { useState } from "react"
import { motion } from "framer-motion"

type Props = {
    menuItem: MenuItem;
    addToCart: () => void;
    removeFromCart?: () => void;
    isInCart?: boolean;
    quantity?: number;
}

const MenuItems = ({menuItem, addToCart, removeFromCart, isInCart = false, quantity = 0}: Props) => {
    const [isAdding, setIsAdding] = useState(false)
    const [justAdded, setJustAdded] = useState(false)

    const handleAddToCart = async () => {
        setIsAdding(true)
        addToCart()
        
        // Show success feedback
        setJustAdded(true)
        setTimeout(() => setJustAdded(false), 2000)
        setTimeout(() => setIsAdding(false), 500)
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
        >
            <Card className={`relative overflow-hidden transition-all duration-300 ${
                isInCart ? 'ring-2 ring-orange-500 bg-orange-50' : 'hover:shadow-lg hover:border-orange-300'
            }`}>
                <CardHeader className="pb-3">
                    <CardTitle className="text-lg font-semibold text-gray-900">
                        {menuItem.name}
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="text-2xl font-bold text-orange-600">
                            ₵{menuItem.price.toFixed(2)}
                        </div>
                        
                        <div className="flex items-center gap-2">
                            {isInCart ? (
                                <div className="flex items-center gap-2">
                                    <Button
                                        onClick={removeFromCart}
                                        variant="outline"
                                        size="sm"
                                        className="w-8 h-8 p-0 rounded-full border-orange-300 hover:bg-orange-50"
                                    >
                                        <Minus className="w-4 h-4" />
                                    </Button>
                                    
                                    <div className="flex items-center gap-1 text-sm text-orange-600 font-medium min-w-[60px] justify-center">
                                        <span className="bg-orange-100 px-2 py-1 rounded-full">{quantity}</span>
                                    </div>
                                    
                                    <Button
                                        onClick={handleAddToCart}
                                        disabled={isAdding}
                                        className="w-8 h-8 p-0 rounded-full bg-orange-500 hover:bg-orange-600 text-white"
                                        size="sm"
                                    >
                                        {isAdding ? (
                                            <motion.div
                                                animate={{ rotate: 360 }}
                                                transition={{ duration: 0.5, repeat: Infinity, ease: "linear" }}
                                            >
                                                <Plus className="w-4 h-4" />
                                            </motion.div>
                                        ) : justAdded ? (
                                            <Check className="w-4 h-4" />
                                        ) : (
                                            <Plus className="w-4 h-4" />
                                        )}
                                    </Button>
                                </div>
                            ) : (
                                <Button
                                    onClick={handleAddToCart}
                                    disabled={isAdding}
                                    className={`bg-orange-500 hover:bg-orange-600 text-white font-medium px-4 py-2 rounded-lg transition-all duration-200 ${
                                        justAdded ? 'animate-pulse' : ''
                                    }`}
                                    size="sm"
                                >
                                    {isAdding ? (
                                        <motion.div
                                            animate={{ rotate: 360 }}
                                            transition={{ duration: 0.5, repeat: Infinity, ease: "linear" }}
                                        >
                                            <Plus className="w-4 h-4" />
                                        </motion.div>
                                    ) : justAdded ? (
                                        <Check className="w-4 h-4" />
                                    ) : (
                                        <>
                                            <ShoppingCart className="w-4 h-4 mr-1" />
                                            Add to Cart
                                        </>
                                    )}
                                </Button>
                            )}
                        </div>
                    </div>
                    
                    {justAdded && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="absolute inset-0 bg-green-100 flex items-center justify-center"
                        >
                            <div className="text-green-600 font-semibold flex items-center gap-2">
                                <Check className="w-5 h-5" />
                                Added to cart!
                            </div>
                        </motion.div>
                    )}
                </CardContent>
            </Card>
        </motion.div>
    )
}

export default MenuItems;